# Fase D: métricas, interpretación y riesgos residuales

## Resultados cuantitativos

La base de cálculo es la matriz de 12 casos CP-01 a CP-12 de la [Fase C](./plan-pruebas.md), ejecutados en la última corrida registrada en [resultado-npm-test.txt](./resultado-npm-test.txt).

| Métrica | Fórmula | Resultado |
|---|---|---:|
| Casos aprobados | Casos PASS / casos ejecutados × 100 = 12 / 12 × 100 | **100 %** |
| Tasa de ejecución | Casos ejecutados / casos planificados × 100 = 12 / 12 × 100 | **100 %** |
| Casos fallidos | Casos FAIL / casos ejecutados × 100 = 0 / 12 × 100 | **0 %** |

### Defectos abiertos por severidad

Conteo del registro de defectos de la Fase C, limitado a los casos y el alcance evaluados:

| Severidad | Abiertos |
|---|---:|
| Crítica | 0 |
| Alta | 0 |
| Media | 0 |
| Baja | 0 |
| **Total** | **0** |

No se observaron defectos que requirieran asignar severidad. Cero defectos abiertos significa cero defectos confirmados en esta ejecución, no que se haya demostrado la ausencia de todos los defectos posibles.

## Métrica técnica verificable: cobertura de código

Comando reproducible:

```powershell
npm test -- --experimental-test-coverage
```

La ejecución aprobó 12/12 casos y generó el informe de cobertura de Node.js, guardado en [resultado-cobertura.txt](./resultado-cobertura.txt).

| Módulo de producción | Cobertura de líneas |
|---|---:|
| `cli.js` | 91.57 % |
| `constants.js` | 100.00 % |
| `errors.js` | 95.24 % |
| `task-repository.js` | 80.85 % |
| `task-service.js` | 91.67 % |
| **Promedio aritmético no ponderado de los cinco módulos** | **91.87 %** |

El resumen del runner para **todos** los archivos (producción y pruebas) es 93.11 % de líneas, 87.50 % de ramas y 98.25 % de funciones. No debe confundirse ese agregado con el promedio de módulos productivos indicado arriba. La cobertura es una métrica diagnóstica, no un criterio de aceptación fijado antes de probar; ejecutar una línea no prueba por sí solo que su comportamiento sea correcto.

## Interpretación y limitaciones

- Los porcentajes de casos cumplen los umbrales didácticos de Fase A (100 % de CRUD y al menos 80 % global); el plan completo se ejecutó y todos los casos pasaron.
- La cobertura de producción varía de 80.85 % a 100 %. `task-repository.js` es el módulo con menor cobertura; no se ejercitaron todas las rutas de error de permisos, escritura/renombrado ni preparación de directorios.
- Las pruebas usan archivos temporales locales en Windows con Node.js 22.18.0. No verifican otros sistemas operativos o versiones de Node.
- No se midieron carga, latencia, memoria ni grandes volúmenes de tareas. El repositorio lee y reescribe el documento JSON completo y el servicio busca tareas en memoria; el comportamiento con archivos grandes no se conoce.
- No se evaluaron autenticación, permisos de acceso del sistema operativo, uso concurrente, red, interfaz gráfica ni recuperación automática. Docker no estaba disponible, pero no se necesitó porque no hay servicios externos.
- El caso de recuperación prueba restaurar manualmente una copia válida; no demuestra que la aplicación repare datos corruptos automáticamente.

## Riesgos residuales

| Riesgo residual | Probabilidad / impacto cualitativo | Mitigación recomendada |
|---|---|---|
| Acceso o modificación local del JSON por otra persona/proceso | Depende de los permisos del equipo; impacto potencial alto por exposición o alteración de tareas. | Restringir permisos del directorio y proteger el dispositivo; no almacenar información sensible. |
| JSON dañado sin copia de respaldo | Probabilidad no estimada; impacto alto si se pierden tareas. El gestor informa el error, pero no reconstruye el archivo. | Realizar copias de seguridad externas y restaurar una copia válida si ocurre. |
| Dos procesos escriben a la vez | Poco probable en uso individual; podría perderse la última actualización por escrituras concurrentes. | Ejecutar una sola instancia o agregar bloqueo/transacción si se requiere concurrencia. |
| Fallo de permisos, disco lleno o error al escribir | No inducido por las pruebas; impacto potencial alto para la operación afectada. | Revisar permisos y espacio, conservar respaldos y verificar el error `ERR_TASK_STORE`. |
| Crecimiento del JSON | No se midió; las operaciones reescriben el archivo y pueden degradarse con muchos registros. | Limitar el volumen esperado; evaluar una base de datos si crece el uso. |

## Decisión de la Fase D

Los indicadores cuantitativos son favorables dentro del alcance definido, pero la cobertura incompleta y los riesgos locales/de concurrencia impiden interpretar el 100 % de aprobación como garantía general de calidad o seguridad. Los umbrales son didácticos y no representan certificación ni exigencia normativa ISO.

El dictamen de entrega y las mejoras priorizadas se encuentran en [dictamen-entrega.md](./dictamen-entrega.md).
