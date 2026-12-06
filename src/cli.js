const path = require("node:path");
const { TASK_STATUSES } = require("./constants");
const { AppError, ValidationError } = require("./errors");
const { TaskRepository } = require("./task-repository");
const { TaskService } = require("./task-service");

function printUsage() {
  console.log(`Uso:
  npm start -- list
  npm start -- add <título> [descripción]
  npm start -- show <id>
  npm start -- status <id> <${TASK_STATUSES.join("|")}>
  npm start -- delete <id>`);
}

function requireArgumentCount(args, expected, command) {
  if (args.length !== expected) {
    throw new ValidationError(`Uso incorrecto del comando "${command}". Consulta "npm start -- help".`);
  }
}

function createService() {
  const storageFile = process.env.TASKS_FILE || path.join(process.cwd(), "data", "tasks.json");
  return new TaskService(new TaskRepository(storageFile));
}

function main(args = process.argv.slice(2)) {
  const [command, ...commandArgs] = args;
  if (command === undefined || command === "help") {
    printUsage();
    return;
  }

  const service = createService();
  let result;

  switch (command) {
    case "list":
      requireArgumentCount(commandArgs, 0, command);
      result = service.getTasks();
      break;
    case "add":
      if (commandArgs.length === 0) {
        throw new ValidationError('Indica el título de la tarea. Consulta "npm start -- help".');
      }
      result = service.createTask({
        title: commandArgs[0],
        description: commandArgs.slice(1).join(" "),
      });
      break;
    case "show":
      requireArgumentCount(commandArgs, 1, command);
      result = service.getTask(commandArgs[0]);
      break;
    case "status":
      requireArgumentCount(commandArgs, 2, command);
      result = service.updateTaskStatus(commandArgs[0], commandArgs[1]);
      break;
    case "delete":
      requireArgumentCount(commandArgs, 1, command);
      result = service.deleteTask(commandArgs[0]);
      break;
    default:
      throw new ValidationError(`Comando desconocido: ${command}. Consulta "npm start -- help".`);
  }

  console.log(JSON.stringify(result, null, 2));
}

if (require.main === module) {
  try {
    main();
  } catch (error) {
    if (error instanceof AppError) {
      console.error(`Error: ${error.message} (${error.code})`);
    } else {
      console.error("Error inesperado:", error);
    }
    process.exitCode = 1;
  }
}

module.exports = { main, printUsage };
