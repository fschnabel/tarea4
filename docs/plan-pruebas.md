# Fase C: plan de pruebas

## Objetivo

Verificar de forma repetible los requisitos RF-01 a RF-04 definidos en [evaluacion-calidad.md](./evaluacion-calidad.md): operaciones CRUD, persistencia JSON, validación de entradas, errores visibles y recuperación tras restaurar un archivo válido. El plan organiza diseño, ejecución y evidencia con trazabilidad a ISO/IEC/IEEE 29119; no es una certificación.

## Alcance

Incluye el servicio, el repositorio JSON y los comandos de la CLI (`add`, `list`, `show`, `status`, `delete`, `help`). Incluye límites de longitud, estados, IDs inexistentes, JSON malformado y recuperación manual del almacenamiento.

No incluye HTTP, interfaz gráfica, autenticación, permisos multiusuario, sincronización entre procesos, rendimiento, respaldo automático ni recuperación automática del archivo. Playwright y Docker no son necesarios: el producto no renderiza HTML ni depende de servicios externos. La autenticación no se prueba porque no forma parte del alcance de Fase A.

## Ambiente y procedimiento

- Sistema operativo: Windows.
- Node.js: 22.18.0.
- npm: 11.5.2.
- Docker CLI: 29.9.2 disponible; daemon no disponible. `docker info` informó: `failed to connect to the docker API at npipe:////./pipe/dockerDesktopLinuxEngine; check if the path is correct and if the daemon is running: open //./pipe/dockerDesktopLinuxEngine: The system cannot find the file specified.` No bloquea esta prueba: no hay infraestructura externa que requiera Docker.
- Datos: cada prueba automatizada crea un directorio y un archivo JSON temporal propio, con limpieza al finalizar.
- Herramientas: `node:test`, `node:assert/strict`, `spawnSync` para comprobar los procesos reales de CLI y ESLint para análisis estático.

Desde la raíz del proyecto:

```powershell
npm ci
npm run build
npm test
npm run lint
```

La suite se ejecuta con `npm test`; los archivos de prueba son `tests/task-service.test.js`, `tests/task-recovery.test.js` y `tests/cli.test.js`. Cada caso de abajo tiene un ID en el nombre de su prueba automatizada.

## Riesgos y controles

| Riesgo | Control previsto |
|---|---|
| Datos de una prueba afectan a otra | Usar directorios temporales únicos y limpieza en `t.after`. |
| JSON corrupto provoca éxito falso o pérdida silenciosa | Exigir `ERR_TASK_STORE_CORRUPT`; recuperación probada restaurando una copia válida, no por reparación automática. |
| Entradas inválidas alteran tareas existentes | Comparar el archivo byte a byte antes y después del rechazo. |
| CLI falla aunque el módulo funcione | Ejecutar procesos Node independientes y comprobar salida, código de retorno y JSON. |
| Acceso local o escrituras concurrentes | Quedan fuera de alcance; el gestor no implementa autenticación ni coordinación multi-proceso. |

## Responsables

- **Estudiante — diseño y ejecución de pruebas:** prepara el entorno, ejecuta comandos y conserva evidencias.
- **Estudiante — implementación:** analiza y corrige defectos confirmados, y solicita reejecución de los casos afectados.
- **Docente o par revisor:** puede revisar trazabilidad y dictamen; revisión independiente pendiente de asignación.

## Criterios de aceptación

Fijados en Fase A, antes de esta ejecución:

1. 100 % de casos esenciales CRUD aprobados.
2. 100 % de casos de validación, error y persistencia aprobados.
3. Al menos 80 % de los casos automatizados aprobados.
4. Cero defectos críticos o altos abiertos.
5. `npm run lint` y `npm run build` terminan con código 0.

Los umbrales son criterios didácticos del equipo; no son exigencias normativas de ISO/IEC 25010 ni ISO/IEC/IEEE 29119. Un fallo de caso CRUD esencial bloquea la recomendación de entrega aunque se supere el porcentaje global.

## Casos de prueba

| ID | Tipo | Preparación y pasos resumidos | Resultado esperado | Automatización |
|---|---|---|---|---|
| CP-01 | Positivo | Crear tarea con título y descripción rodeados de espacios. | Campos recortados, ID/fechas presentes y estado inicial `pending`. | Sí: `tests/task-service.test.js` |
| CP-02 | Positivo | Crear dos tareas; consultar una por ID y listar todas. | Se devuelven exactamente la tarea solicitada y la lista completa. | Sí: `tests/task-service.test.js` |
| CP-03 | Positivo | Cambiar estado a cada valor permitido. | Se guarda y devuelve `in_progress`, `completed` y `pending`. | Sí: `tests/task-service.test.js` |
| CP-04 | Positivo | Eliminar una tarea existente y volver a listar. | Se devuelve la tarea eliminada y la lista queda vacía. | Sí: `tests/task-service.test.js` |
| CP-05 | Positivo | Crear tarea; crear servicio nuevo usando el mismo archivo. | La tarea completa se conserva tras reabrir el repositorio. | Sí: `tests/task-service.test.js` |
| CP-06 | Límite válido | Crear con título de 120 y descripción de 1000 caracteres. | Ambos valores se aceptan sin truncarse. | Sí: `tests/task-service.test.js` |
| CP-07 | Negativo/límite | Probar título vacío y de 121, descripción de 1001 y estado no permitido. Comparar JSON antes/después. | Cada entrada se rechaza con `ERR_INVALID_TASK_INPUT`; el archivo no cambia. | Sí: `tests/task-service.test.js` |
| CP-08 | Negativo | Consultar y eliminar un ID inexistente. | Ambas operaciones responden `ERR_TASK_NOT_FOUND`. | Sí: `tests/task-service.test.js` |
| CP-09 | Negativo | Leer archivo con JSON malformado y después una lista con esquema inválido. | Cada lectura informa `ERR_TASK_STORE_CORRUPT`. | Sí: `tests/task-recovery.test.js` |
| CP-10 | Recuperación | Crear tarea y guardar copia válida; corromper archivo, confirmar error y restaurar la copia. Consultar y crear otra tarea. | Tras la restauración, el servicio vuelve a operar y mantiene los datos. | Sí: `tests/task-recovery.test.js` |
| CP-11 | Positivo CLI | Ejecutar `add`, `list`, `status`, `show`, `delete` y `list` en almacenamiento aislado. | Cada comando devuelve código 0 y datos/estado esperados; al final la lista está vacía. | Sí: `tests/cli.test.js` |
| CP-12 | Negativo + interacción CLI | Ejecutar `help` y después `add` con título en blanco. | Ayuda enumera comandos/estados; entrada inválida muestra error y código 1. | Sí: `tests/cli.test.js` |

Se diseñaron 12 casos: seis positivos (CP-01 a CP-05 y CP-11), cinco negativos o de límite (CP-06 a CP-09 y CP-12) y uno de recuperación (CP-10). Los 12 se automatizan, superando el mínimo de cinco.
