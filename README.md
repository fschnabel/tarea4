# Gestor de tareas

Aplicación local de línea de comandos en Node.js para crear, consultar, cambiar el estado y eliminar tareas. El almacenamiento predeterminado es `data/tasks.json`.

## Requisitos

- Node.js 20.19 o superior.
- npm.

## Instalación y comprobaciones

Desde la raíz del proyecto:

```powershell
npm ci
npm run build
npm test
npm run lint
```

`build` comprueba la sintaxis de los módulos; `test` ejecuta las pruebas con el runner integrado de Node.js; `lint` revisa el código con ESLint.

## Estructura

- `src/`: CLI, servicio, repositorio, constantes y errores.
- `tests/`: pruebas del servicio, la CLI y la recuperación del JSON.
- `docs/`: fases de evaluación, dictamen y evidencias de ejecución.

## Uso de la CLI

```powershell
npm start -- help
npm start -- add "Preparar entrega" "Revisar criterios"
npm start -- list
npm start -- show <id>
npm start -- status <id> in_progress
npm start -- delete <id>
```

Los estados válidos son `pending`, `in_progress` y `completed`. El título es obligatorio y admite hasta 120 caracteres; la descripción es opcional y admite hasta 1000. Los errores se escriben en la salida de error y terminan con código distinto de cero.

Para usar otro archivo en PowerShell:

```powershell
$env:TASKS_FILE = ".\tmp\tasks.json"
npm start -- list
```

La variable se mantiene en esa sesión de PowerShell. Si no se define, se usa `data/tasks.json` dentro del directorio actual.

## Uso desde otro módulo

```javascript
const path = require("node:path");
const { TaskRepository } = require("./src/task-repository");
const { TaskService } = require("./src/task-service");

const repository = new TaskRepository(path.join(process.cwd(), "data", "tasks.json"));
const tasks = new TaskService(repository);

const task = tasks.createTask({ title: "Preparar entrega" });
tasks.updateTaskStatus(task.id, "completed");
```

Los errores de entrada tienen código `ERR_INVALID_TASK_INPUT`; las tareas inexistentes, `ERR_TASK_NOT_FOUND`; los datos corruptos, `ERR_TASK_STORE_CORRUPT`; y los fallos de lectura/escritura del archivo, `ERR_TASK_STORE`. El producto es local y no implementa autenticación ni coordinación entre procesos.

La evaluación está documentada por fases en [docs/evaluacion-calidad.md](docs/evaluacion-calidad.md), [docs/plan-pruebas.md](docs/plan-pruebas.md), [docs/reporte-pruebas.md](docs/reporte-pruebas.md), [docs/metricas-evaluacion.md](docs/metricas-evaluacion.md) y [docs/dictamen-entrega.md](docs/dictamen-entrega.md).
