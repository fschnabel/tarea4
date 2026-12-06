# Fase E: dictamen de entrega

## Dictamen

**Aceptable con condiciones.**

La suite de Fase C ejecutó y aprobó 12 de 12 casos (100 %); la tasa de ejecución fue 100 %, `npm run build` y `npm run lint` terminaron con código 0, y no se registraron defectos abiertos en el alcance evaluado. La cobertura de líneas promedio no ponderado de módulos de producción fue 91.87 %.

La recomendación queda condicionada al uso local de una sola instancia, a restringir el acceso al archivo JSON mediante permisos del sistema operativo y a mantener copias de respaldo externas. No se recomienda usarlo como servicio multiusuario ni guardar datos sensibles sin atender las mejoras P1/P2. El dictamen no constituye certificación ISO.

## Evidencias consideradas

- [Plan y 12 casos de prueba](./plan-pruebas.md).
- [Reporte por caso, defectos y reejecución](./reporte-pruebas.md).
- [Métricas, cobertura, interpretación y riesgos residuales](./metricas-evaluacion.md).
- Salidas reproducibles: [npm test](./resultado-npm-test.txt), [cobertura](./resultado-cobertura.txt), [build](./resultado-npm-build.txt) y [lint](./resultado-npm-lint.txt).

## Tres mejoras priorizadas

| Prioridad | Mejora propuesta | Sustento y criterio de cierre |
|---|---|---|
| **P1 — Alta** | Añadir copias de seguridad/versionado del JSON y un procedimiento de restauración verificado. | CP-10 depende de restaurar manualmente una copia y la aplicación no recupera datos corruptos por sí sola. Cerrar cuando la copia y restauración tengan pruebas automatizadas y se verifique que no pierden tareas. |
| **P2 — Alta si hay más de una instancia** | Serializar escrituras con bloqueo o migrar a una base de datos transaccional. | El alcance y las pruebas excluyen concurrencia; dos procesos podrían sobrescribir cambios. Cerrar con una prueba de escrituras simultáneas que confirme ausencia de actualizaciones perdidas. |
| **P3 — Media** | Ampliar pruebas de fallos de sistema de archivos y elevar cobertura de `task-repository.js`; fijar después un objetivo de cobertura acordado. | El repositorio tiene 80.85 % de cobertura de líneas y permanecen sin ejecutar rutas de errores de lectura/escritura/directorio. Cerrar ejercitando esas rutas y verificando los códigos de error; establecer el umbral antes de una siguiente ronda de pruebas. |

## Estructura entregada

El repositorio contiene `src/`, `tests/`, `docs/` y este `README.md`. La secuencia Git incluye cinco commits o más; consultar `git log --oneline`.
