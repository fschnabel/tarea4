# Fase A: alcance, riesgos y criterios de aceptación

## Producto y alcance

**Producto definido en Fase A y desarrollado en Fase B:** gestor local de tareas en Node.js, con interfaz de línea de comandos y módulo reutilizable; persistencia en archivo JSON. Cada tarea tiene identificador, título, descripción, estado y marcas de tiempo. Los estados permitidos son `pending`, `in_progress` y `completed`.

La evaluación planificada considera creación, consulta, actualización de estado, eliminación, persistencia, validación y errores. Quedan fuera del alcance multiusuario, sincronización entre procesos, acceso remoto, copias de seguridad y recuperación automática de un archivo dañado.

## Usuarios y necesidades

| Usuario | Necesidad |
|---|---|
| Persona que organiza trabajo individual | Crear tareas, consultarlas y actualizar su estado sin perder información al reiniciar. |
| Persona que mantiene o evalúa el producto | Usar comandos previsibles, recibir errores comprensibles y repetir pruebas aisladas. |
| Proceso consumidor del módulo | Invocar las operaciones CRUD y distinguir fallos mediante códigos de error. |

## Funciones evaluadas

1. Crear tarea con título obligatorio y descripción opcional.
2. Consultar todas las tareas o una por identificador.
3. Cambiar el estado solo a uno de los valores permitidos.
4. Eliminar una tarea existente.
5. Persistir cambios en JSON y leerlos desde una nueva instancia.
6. Rechazar entradas inválidas y comunicar errores de tarea inexistente o almacenamiento corrupto.

## Riesgos principales

| Riesgo | Efecto | Control / prueba |
|---|---|---|
| Un cambio CRUD no se guarda | Pérdida o desactualización de tareas | Reabrir el gestor con el mismo archivo y verificar datos. |
| Entrada inválida aceptada | Estado o datos incoherentes | Casos negativos para título, longitud y estado; verificar que JSON no cambie. |
| Archivo JSON corrupto | No se pueden consultar tareas; riesgo de ocultar el problema | Verificar error explícito y código `ERR_TASK_STORE_CORRUPT`. No se intenta reparar automáticamente. |
| Identificador inexistente tratado como éxito | Usuario cree que una operación ocurrió cuando no | Consultar y eliminar un ID inexistente; exigir `ERR_TASK_NOT_FOUND`. |
| Acceso local no autorizado al archivo | Exposición o alteración de tareas | El producto no implementa autenticación; depende de permisos del sistema operativo. Es una limitación residual, no una garantía de seguridad. |

## Atributos ISO/IEC 25010 seleccionados

Se usan como modelo de calidad para organizar la evaluación, no como certificación. Las métricas y umbrales de este trabajo son criterios didácticos del equipo.

- **Adecuación funcional**: que las funciones previstas produzcan los resultados especificados.
- **Fiabilidad**: continuidad e integridad de la información ante reapertura y errores de almacenamiento.
- **Seguridad**: protección de integridad frente a entradas no válidas y comunicación de fallos. El alcance local sin autenticación se declara expresamente.
- **Capacidad de interacción (usabilidad)**: comandos básicos documentados y errores visibles para la persona usuaria.

La matriz deja definidos los métodos de prueba y las evidencias que se recopilarán en la fase de ejecución, siguiendo una trazabilidad de planificación y diseño de pruebas alineada con ISO/IEC/IEEE 29119. Este trabajo no afirma conformidad ni certificación con las normas.

## Criterios fijados antes de ejecutar pruebas

1. Aprobar el 100 % de los casos esenciales CRUD: crear, listar/consultar, actualizar estado y eliminar.
2. Aprobar todos los casos de validación de entradas y manejo de errores.
3. Aprobar el caso de persistencia tras abrir una nueva instancia.
4. Lograr al menos 80 % de casos aprobados en el conjunto planificado.
5. No dejar defectos críticos o altos abiertos.
6. Cuando exista la implementación, `npm run lint` debe terminar sin errores.

Los umbrales anteriores son didácticos y no son exigencias normativas de ISO/IEC 25010 ni ISO/IEC/IEEE 29119. Un fallo de un caso esencial impide recomendar la entrega aunque se supere el porcentaje global. Los criterios se fijan antes de la ejecución; los resultados y la decisión final se registrarán después en la columna de evidencia/decisión.

## Matriz de trazabilidad y evaluación

| Necesidad | Atributo ISO/IEC 25010 | Requisito verificable | Métrica / criterio | Método de prueba | Evidencia prevista | Decisión previa a la prueba |
|---|---|---|---|---|---|---|
| Registrar y administrar trabajo | Adecuación funcional | RF-01: se puede crear y consultar una tarea; cambiar su estado a un valor permitido; eliminarla. | 100 % de los casos esenciales de creación, consulta, actualización y eliminación aprobados; resultados coinciden con lo esperado. | Diseñar y ejecutar casos positivos para cada operación CRUD; comprobar valores devueltos y estado persistido. | Casos identificados por operación; registro de resultados y salidas de prueba a generar durante la ejecución. | Aceptar RF-01 solo si pasan todos los casos CRUD; un fallo bloquea la recomendación de entrega. Pendiente de prueba. |
| No perder tareas entre sesiones | Fiabilidad | RF-02: las operaciones confirmadas se conservan en el archivo JSON y se leen al iniciar nuevamente. | 100 % de los casos de persistencia aprobados; un archivo corrupto debe producir un error observable. | Crear/modificar una tarea, iniciar una nueva instancia y comparar; probar JSON malformado. | Registro de pasos, resultados observados y mensajes/códigos de error; a generar durante la ejecución. | Aceptar RF-02 si los datos se conservan y la corrupción no se presenta como operación exitosa. Pendiente de prueba. |
| Evitar datos incoherentes | Seguridad (integridad) | RF-03: título y estado se validan; una entrada inválida no debe modificar el almacenamiento. | 100 % de entradas inválidas probadas son rechazadas y el contenido almacenado queda sin cambios. | Casos negativos para título vacío/excedido y estado no permitido; comparar el almacenamiento antes y después. | Datos de prueba, resultado esperado/obtenido y comparación del archivo; a generar durante la ejecución. | Aceptar RF-03 si todos los intentos inválidos se rechazan sin efectos laterales. El control de acceso local queda fuera del alcance. Pendiente de prueba. |
| Usar el producto y entender fallos | Capacidad de interacción | RF-04: la interfaz documenta operaciones y estados permitidos; los errores son visibles y no aparentan éxito. | 100 % de comandos documentados con resultado reproducible; errores terminan con indicación/código de fallo. | Inspeccionar ayuda y documentación; ejecutar comandos válidos e inválidos y registrar salidas/códigos. | Transcripción de comandos, salidas estándar y errores; a generar durante la ejecución. | Aceptar RF-04 si los comandos se entienden y los errores se comunican claramente. Pendiente de prueba. |

## Estado de la decisión

**Criterios de Fase A definidos antes de la implementación y de la ejecución.** La validación técnica realizada durante la Fase B aprobó `npm run build`, 6/6 pruebas automatizadas y `npm run lint`. La evaluación formal de Fase C deberá recopilar evidencias, calcular el porcentaje de aprobación y revisar defectos críticos/altos; por ello, aún no se emite dictamen de entrega.
