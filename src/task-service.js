const { randomUUID } = require("node:crypto");
const { TASK_STATUSES, TITLE_MAX_LENGTH, DESCRIPTION_MAX_LENGTH } = require("./constants");
const { TaskNotFoundError, ValidationError } = require("./errors");

function validateId(id) {
  if (typeof id !== "string" || id.trim().length === 0) {
    throw new ValidationError("El identificador debe ser un texto no vacío.");
  }
}

function validateCreateInput(input) {
  if (input === null || typeof input !== "object" || Array.isArray(input)) {
    throw new ValidationError("Los datos de la tarea deben ser un objeto.");
  }

  const { title, description = "" } = input;
  if (typeof title !== "string" || title.trim().length === 0 || title.trim().length > TITLE_MAX_LENGTH) {
    throw new ValidationError(`El título debe tener entre 1 y ${TITLE_MAX_LENGTH} caracteres.`);
  }
  if (typeof description !== "string" || description.length > DESCRIPTION_MAX_LENGTH) {
    throw new ValidationError(`La descripción debe ser texto de hasta ${DESCRIPTION_MAX_LENGTH} caracteres.`);
  }
  return { title: title.trim(), description: description.trim() };
}

class TaskService {
  constructor(repository) {
    if (!repository || typeof repository.readAll !== "function" || typeof repository.writeAll !== "function") {
      throw new TypeError("Se requiere un repositorio de tareas válido.");
    }
    this.repository = repository;
  }

  createTask(input = {}) {
    const { title, description } = validateCreateInput(input);
    const tasks = this.repository.readAll();
    const now = new Date().toISOString();
    const task = {
      id: randomUUID(),
      title,
      description,
      status: TASK_STATUSES[0],
      createdAt: now,
      updatedAt: now,
    };

    tasks.push(task);
    this.repository.writeAll(tasks);
    return { ...task };
  }

  getTasks() {
    return this.repository.readAll().map((task) => ({ ...task }));
  }

  getTask(id) {
    validateId(id);
    const task = this.repository.readAll().find((item) => item.id === id);
    if (!task) {
      throw new TaskNotFoundError(id);
    }
    return { ...task };
  }

  updateTaskStatus(id, status) {
    validateId(id);
    if (!TASK_STATUSES.includes(status)) {
      throw new ValidationError(`El estado debe ser uno de: ${TASK_STATUSES.join(", ")}.`);
    }

    const tasks = this.repository.readAll();
    const task = tasks.find((item) => item.id === id);
    if (!task) {
      throw new TaskNotFoundError(id);
    }

    task.status = status;
    task.updatedAt = new Date().toISOString();
    this.repository.writeAll(tasks);
    return { ...task };
  }

  deleteTask(id) {
    validateId(id);
    const tasks = this.repository.readAll();
    const task = tasks.find((item) => item.id === id);
    if (!task) {
      throw new TaskNotFoundError(id);
    }

    this.repository.writeAll(tasks.filter((item) => item.id !== id));
    return { ...task };
  }
}

module.exports = { TaskService };
