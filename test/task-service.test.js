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

test("CP-01: crea una tarea válida con estado inicial y campos normalizados", (t) => {
  const { service } = makeService(t);
  const task = service.createTask({ title: "  Preparar entrega  ", description: " Revisar criterios " });

  assert.equal(task.title, "Preparar entrega");
  assert.equal(task.description, "Revisar criterios");
  assert.equal(task.status, "pending");
  assert.ok(task.id);
  assert.equal(task.updatedAt, task.createdAt);
});

test("CP-02: consulta una tarea individual y lista todas las tareas", (t) => {
  const { service } = makeService(t);
  const first = service.createTask({ title: "Primera" });
  const second = service.createTask({ title: "Segunda" });

  assert.deepEqual(service.getTask(first.id), first);
  assert.deepEqual(service.getTasks(), [first, second]);
});

test("CP-03: actualiza el estado a los valores permitidos", (t) => {
  const { service } = makeService(t);
  const task = service.createTask({ title: "Cambiar estado" });

  for (const status of ["in_progress", "completed", "pending"]) {
    assert.equal(service.updateTaskStatus(task.id, status).status, status);
  }
});

test("CP-04: elimina una tarea existente y deja la lista vacía", (t) => {
  const { service } = makeService(t);
  const task = service.createTask({ title: "Eliminar" });

  assert.deepEqual(service.deleteTask(task.id), task);
  assert.deepEqual(service.getTasks(), []);
});

test("CP-05: conserva tareas al crear un nuevo servicio sobre el mismo archivo", (t) => {
  const { service, storageFile } = makeService(t);
  const task = service.createTask({ title: "Persistir" });
  const reopened = new TaskService(new TaskRepository(storageFile));

  assert.deepEqual(reopened.getTask(task.id), task);
});

test("CP-06: acepta los límites máximos de título y descripción", (t) => {
  const { service } = makeService(t);
  const task = service.createTask({
    title: "T".repeat(120),
    description: "D".repeat(1000),
  });

  assert.equal(task.title.length, 120);
  assert.equal(task.description.length, 1000);
});

test("CP-07: rechaza entradas inválidas y no modifica el almacenamiento", (t) => {
  const { service, storageFile } = makeService(t);
  const task = service.createTask({ title: "Válida" });
  const before = fs.readFileSync(storageFile, "utf8");

  assert.throws(() => service.createTask({ title: " " }), { code: "ERR_INVALID_TASK_INPUT" });
  assert.throws(() => service.createTask({ title: "x".repeat(121) }), { code: "ERR_INVALID_TASK_INPUT" });
  assert.throws(() => service.createTask({ title: "Otra", description: "x".repeat(1001) }), {
    code: "ERR_INVALID_TASK_INPUT",
  });
  assert.throws(() => service.updateTaskStatus(task.id, "blocked"), { code: "ERR_INVALID_TASK_INPUT" });
  assert.equal(fs.readFileSync(storageFile, "utf8"), before);
});

test("CP-08: informa si se consulta o elimina una tarea inexistente", (t) => {
  const { service } = makeService(t);

  assert.throws(() => service.getTask("missing-id"), { code: "ERR_TASK_NOT_FOUND" });
  assert.throws(() => service.deleteTask("missing-id"), { code: "ERR_TASK_NOT_FOUND" });
});
