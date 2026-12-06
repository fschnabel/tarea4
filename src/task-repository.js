const fs = require("node:fs");
const path = require("node:path");
const { randomUUID } = require("node:crypto");
const { TASK_STATUSES, TITLE_MAX_LENGTH, DESCRIPTION_MAX_LENGTH } = require("./constants");
const { TaskStoreError, TaskStorageError, ValidationError } = require("./errors");

function isValidTask(task) {
  return task !== null
    && typeof task === "object"
    && !Array.isArray(task)
    && typeof task.id === "string"
    && task.id.length > 0
    && typeof task.title === "string"
    && task.title.trim().length > 0
    && task.title.length <= TITLE_MAX_LENGTH
    && typeof task.description === "string"
    && task.description.length <= DESCRIPTION_MAX_LENGTH
    && TASK_STATUSES.includes(task.status)
    && typeof task.createdAt === "string"
    && !Number.isNaN(Date.parse(task.createdAt))
    && typeof task.updatedAt === "string"
    && !Number.isNaN(Date.parse(task.updatedAt));
}

class TaskRepository {
  constructor(storageFile) {
    if (typeof storageFile !== "string" || storageFile.trim().length === 0) {
      throw new ValidationError("La ruta del archivo debe ser un texto no vacío.");
    }
    this.storageFile = path.resolve(storageFile);
  }

  readAll() {
    this.ensureDirectory();
    if (!fs.existsSync(this.storageFile)) {
      this.writeAll([]);
    }

    let contents;
    try {
      contents = fs.readFileSync(this.storageFile, "utf8");
    } catch (error) {
      throw new TaskStorageError(`No se pudo leer el almacenamiento de tareas: ${error.message}`, error);
    }

    let tasks;
    try {
      tasks = JSON.parse(contents);
    } catch (error) {
      if (error instanceof SyntaxError) {
        throw new TaskStoreError("El archivo de tareas contiene JSON inválido.", error);
      }
      throw error;
    }

    if (!Array.isArray(tasks) || tasks.some((task) => !isValidTask(task))) {
      throw new TaskStoreError("El archivo de tareas no contiene una lista válida de tareas.");
    }

    return tasks.map((task) => ({ ...task }));
  }

  writeAll(tasks) {
    this.ensureDirectory();
    const temporaryFile = `${this.storageFile}.${process.pid}.${randomUUID()}.tmp`;

    try {
      fs.writeFileSync(temporaryFile, `${JSON.stringify(tasks, null, 2)}\n`, { flag: "wx" });
      fs.renameSync(temporaryFile, this.storageFile);
    } catch (error) {
      if (fs.existsSync(temporaryFile)) {
        try {
          fs.unlinkSync(temporaryFile);
        } catch (cleanupError) {
          throw new TaskStorageError(
            `No se guardaron las tareas y no se pudo limpiar el archivo temporal: ${cleanupError.message}`,
            error,
          );
        }
      }
      throw new TaskStorageError(`No se pudieron guardar las tareas: ${error.message}`, error);
    }
  }

  ensureDirectory() {
    try {
      fs.mkdirSync(path.dirname(this.storageFile), { recursive: true });
    } catch (error) {
      throw new TaskStorageError(`No se pudo preparar el almacenamiento de tareas: ${error.message}`, error);
    }
  }
}

module.exports = { TaskRepository };
