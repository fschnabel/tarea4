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

test("la CLI permite crear, listar, actualizar, consultar y eliminar tareas", (t) => {
  const storageFile = makeStorage(t);
  const added = runCli(storageFile, "add", "Comprar leche", "Sin lactosa");
  assert.equal(added.status, 0, added.stderr);
  const task = JSON.parse(added.stdout);

  assert.equal(JSON.parse(runCli(storageFile, "list").stdout)[0].id, task.id);
  assert.equal(JSON.parse(runCli(storageFile, "status", task.id, "in_progress").stdout).status, "in_progress");
  assert.equal(JSON.parse(runCli(storageFile, "show", task.id).stdout).title, "Comprar leche");
  assert.equal(JSON.parse(runCli(storageFile, "delete", task.id).stdout).id, task.id);
  assert.deepEqual(JSON.parse(runCli(storageFile, "list").stdout), []);
});

test("la CLI muestra ayuda y reporta errores con código de salida no cero", (t) => {
  const storageFile = makeStorage(t);
  const help = runCli(storageFile, "help");
  assert.equal(help.status, 0);
  assert.match(help.stdout, /pending\|in_progress\|completed/);

  const invalid = runCli(storageFile, "add", " ");
  assert.equal(invalid.status, 1);
  assert.match(invalid.stderr, /Error:/);
});
