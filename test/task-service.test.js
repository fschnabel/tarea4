const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const { TaskRepository } = require("../src/task-repository");
const { TaskService } = require("../src/task-service");

function makeService(t) {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "gestor-tareas-"));
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
  const storageFile = path.join(directory, "tasks.json");
  return { service: new TaskService(new TaskRepository(storageFile)), storageFile };
}

test("crea, consulta, actualiza el estado y elimina una tarea", (t) => {
  const { service } = makeService(t);
  const task = service.createTask({ title: "  Preparar entrega  ", description: " Revisar criterios " });

  assert.equal(task.title, "Preparar entrega");
  assert.equal(task.description, "Revisar criterios");
  assert.equal(task.status, "pending");
  assert.equal(service.getTask(task.id).id, task.id);
  assert.equal(service.getTasks().length, 1);

  const updated = service.updateTaskStatus(task.id, "completed");
  assert.equal(updated.status, "completed");
  assert.ok(updated.updatedAt >= task.updatedAt);
  assert.equal(service.deleteTask(task.id).id, task.id);
  assert.deepEqual(service.getTasks(), []);
});

test("conserva tareas al crear un nuevo servicio sobre el mismo archivo", (t) => {
  const { service, storageFile } = makeService(t);
  const task = service.createTask({ title: "Persistir" });
  const reopened = new TaskService(new TaskRepository(storageFile));

  assert.deepEqual(reopened.getTask(task.id), task);
});

test("rechaza datos inválidos sin modificar el almacenamiento", (t) => {
  const { service, storageFile } = makeService(t);
  const task = service.createTask({ title: "Válida" });
  const before = fs.readFileSync(storageFile, "utf8");

  assert.throws(() => service.createTask({ title: " " }), { code: "ERR_INVALID_TASK_INPUT" });
  assert.throws(() => service.createTask({ title: "x".repeat(121) }), { code: "ERR_INVALID_TASK_INPUT" });
  assert.throws(() => service.createTask({ title: "Válida", description: "x".repeat(1001) }), { code: "ERR_INVALID_TASK_INPUT" });
  assert.throws(() => service.updateTaskStatus(task.id, "blocked"), { code: "ERR_INVALID_TASK_INPUT" });
  assert.throws(() => service.updateTaskStatus("", "completed"), { code: "ERR_INVALID_TASK_INPUT" });
  assert.equal(fs.readFileSync(storageFile, "utf8"), before);
});

test("comunica IDs inexistentes y almacenamiento JSON corrupto", (t) => {
  const { service, storageFile } = makeService(t);

  assert.throws(() => service.getTask("missing-id"), { code: "ERR_TASK_NOT_FOUND" });
  assert.throws(() => service.deleteTask("missing-id"), { code: "ERR_TASK_NOT_FOUND" });

  fs.writeFileSync(storageFile, "{");
  assert.throws(() => service.getTasks(), { code: "ERR_TASK_STORE_CORRUPT" });

  fs.writeFileSync(storageFile, JSON.stringify([{ id: "incompleta" }]));
  assert.throws(() => service.getTasks(), { code: "ERR_TASK_STORE_CORRUPT" });
});
