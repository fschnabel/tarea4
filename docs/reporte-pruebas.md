# Fase C: reporte de ejecución

## Resumen

| Actividad | Resultado | Código de salida |
|---|---:|---:|
| `npm run build` | PASS | 0 |
| `npm test` | PASS: 12 aprobados, 0 fallidos | 0 |
| `npm run lint` | PASS: sin errores | 0 |

Los resultados detallados se conservaron en [resultado-npm-test.txt](./resultado-npm-test.txt), [resultado-npm-lint.txt](./resultado-npm-lint.txt) y [resultado-npm-build.txt](./resultado-npm-build.txt).

El cálculo de porcentajes, la métrica técnica de cobertura y los riesgos residuales se documentan en [metricas-evaluacion.md](./metricas-evaluacion.md); el informe bruto de cobertura está en [resultado-cobertura.txt](./resultado-cobertura.txt).

## Resultados por caso

| Caso | Resultado |
|---|---|
| CP-01: creación y valores iniciales | PASS |
| CP-02: consulta individual y listado | PASS |
| CP-03: actualización a estados permitidos | PASS |
| CP-04: eliminación | PASS |
| CP-05: persistencia tras reabrir | PASS |
| CP-06: límites máximos permitidos | PASS |
| CP-07: rechazo de datos inválidos sin cambio en JSON | PASS |
| CP-08: IDs inexistentes | PASS |
| CP-09: JSON malformado y esquema inválido | PASS |
| CP-10: recuperación tras restaurar copia válida | PASS |
| CP-11: flujo CRUD de CLI | PASS |
| CP-12: ayuda y error CLI con entrada inválida | PASS |

**Aprobación:** 12/12 = 100 %. Los casos CRUD esenciales (CP-01 a CP-04 y CP-11) aprobaron todos. Persistencia (CP-05), límites/validación, errores y recuperación también aprobaron.

## Defectos

No se observaron defectos en los casos ejecutados.

| ID | Severidad | Descripción | Estado |
|---|---|---|---|
| — | — | No se registraron defectos confirmados en el alcance de CP-01 a CP-12. | Ninguno abierto |

Por tanto, no hay defectos críticos/altos abiertos identificados en el alcance de esta prueba. Esto no sustituye una auditoría de seguridad independiente ni cubre autenticación, concurrencia o recuperación automática.

## Reejecución

La línea base previa a la ampliación de casos fue 6/6 aprobados. Después se ejecutó la suite identificada de 12 casos y se obtuvo 12/12 aprobados. No hubo fallos que requirieran corrección del producto; la ejecución completa posterior sirve como reejecución/regresión tras incorporar CP-01 a CP-12. Build y lint también se repitieron y terminaron con código 0.

## Dictamen de Fase C

Los criterios cuantitativos didácticos de aceptación definidos en Fase A se cumplen para el alcance evaluado. Se recomienda continuar con la revisión de entrega, considerando las limitaciones anotadas en el plan. El resultado no implica certificación de conformidad ISO.
