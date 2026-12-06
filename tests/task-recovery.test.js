const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const { TaskRepository } = require("../src/task-repository");
const { TaskService } = require("../src/task-service");

function makeService(t) {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "gestor-tareas-recovery-"));
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
  const storageFile = path.join(directory, "tasks.json");
  return { service: new TaskService(new TaskRepository(storageFile)), storageFile };
}

test("CP-09: rechaza JSON malformado y registros con esquema inválido", (t) => {
  const { service, storageFile } = makeService(t);

  service.getTasks();
  fs.writeFileSync(storageFile, "{");
  assert.throws(() => service.getTasks(), { code: "ERR_TASK_STORE_CORRUPT" });

  fs.writeFileSync(storageFile, JSON.stringify([{ id: "incompleta" }]));
  assert.throws(() => service.getTasks(), { code: "ERR_TASK_STORE_CORRUPT" });
});

test("CP-10: recupera el servicio después de restaurar una copia JSON válida", (t) => {
  const { service, storageFile } = makeService(t);
  const task = service.createTask({ title: "Recuperar almacenamiento" });
  const validBackup = fs.readFileSync(storageFile, "utf8");

  fs.writeFileSync(storageFile, "{");
  assert.throws(() => service.getTasks(), { code: "ERR_TASK_STORE_CORRUPT" });

  fs.writeFileSync(storageFile, validBackup);
  assert.deepEqual(service.getTask(task.id), task);
  assert.equal(service.createTask({ title: "Servicio disponible" }).title, "Servicio disponible");
});
