const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");

const cliPath = path.join(__dirname, "..", "src", "cli.js");

function makeStorage(t) {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "gestor-tareas-cli-"));
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
  return path.join(directory, "tasks.json");
}

function runCli(storageFile, ...args) {
  return spawnSync(process.execPath, [cliPath, ...args], {
    encoding: "utf8",
    env: { ...process.env, TASKS_FILE: storageFile },
  });
}

test("CP-11: la CLI permite crear, listar, actualizar, consultar y eliminar", (t) => {
  const storageFile = makeStorage(t);
  const added = runCli(storageFile, "add", "Comprar leche", "Sin lactosa");
  assert.equal(added.status, 0, added.stderr);
  const task = JSON.parse(added.stdout);

  const listed = runCli(storageFile, "list");
  assert.equal(listed.status, 0, listed.stderr);
  assert.equal(JSON.parse(listed.stdout)[0].id, task.id);

  const updated = runCli(storageFile, "status", task.id, "in_progress");
  assert.equal(updated.status, 0, updated.stderr);
  assert.equal(JSON.parse(updated.stdout).status, "in_progress");

  const shown = runCli(storageFile, "show", task.id);
  assert.equal(shown.status, 0, shown.stderr);
  assert.equal(JSON.parse(shown.stdout).title, "Comprar leche");

  const deleted = runCli(storageFile, "delete", task.id);
  assert.equal(deleted.status, 0, deleted.stderr);
  assert.equal(JSON.parse(deleted.stdout).id, task.id);

  const emptyList = runCli(storageFile, "list");
  assert.equal(emptyList.status, 0, emptyList.stderr);
  assert.deepEqual(JSON.parse(emptyList.stdout), []);
});

test("CP-12: la CLI muestra ayuda y comunica datos inválidos con error", (t) => {
  const storageFile = makeStorage(t);
  const help = runCli(storageFile, "help");
  assert.equal(help.status, 0);
  assert.match(help.stdout, /pending\|in_progress\|completed/);

  const invalid = runCli(storageFile, "add", " ");
  assert.equal(invalid.status, 1);
  assert.match(invalid.stderr, /Error:/);
});
