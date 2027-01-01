# Validación local de seguridad, 1 de enero de 2027

Alcance: candidato Studio d3b2f362c15115b70648ee3a7ba0655574165e4e con nuevas correcciones locales, candidato Oficina/Catálogos f8516065fec9eff75e15bd6819e4968e908c2104. No llamadas intencionales a servidores reales, migraciones alojadas ni despliegues; las pruebas usan PGlite, dobles de API y navegadores con respuestas simuladas. Sin datos de clientes reales.

## Evidencia
- Seguridad de Studio y Activador: 25/25 (incluye acceso sin sesión, sesión revocada, cinco intentos PIN, aislamiento entre titulares, códigos de vinculación, MFA y caché).
- Regresión seleccionada Studio: 27/27 (incluye impresión, QR por lote/tarjeta, transferencias, recuperación).
- Oficina, privacidad y respaldo: 28/28 (incluye restauración sintética, archivo adulterado o llave errónea).
- Total: 80/80 pruebas ejecutadas en esta sesión; no equivale a cobertura integral. La suite histórica tenía fallos reproducidos en la versión base; sigue pendiente completar esa suite.

## Hallazgos nuevos y corrección local
1. Las escrituras de tarjetas, plantillas y clientes usaban un upsert por ID sin restricción explícita de propietario. Un modelo local reproduce una transferencia indebida cuando no hay trigger de protección. No se inspeccionó el estado vivo del trigger en esta sesión. Se añade RPC de uso exclusivo service_role, vinculada a sesión, que conserva inserción/actualización legítima y asegura conflicto solo del mismo dueño; el lote es atómico.
2. Los dos caminos antiguos de activación usaban comparaciones SQL que permitían NULL. Reproducción local: tarjeta incompleta aceptada. Validación explícita de campos obligatorios en ambos caminos; no elimina opciones ni modifica destino legítimo.

Los archivos de evidencia contienen únicamente datos ficticios. Cambios guardados localmente; GitHub mantiene la versión anterior del candidato. La producción sigue intacta. No afirmar protección absoluta. Falta probar MFA real, restauración real aislada, entorno/servicios desplegados y dispositivos físicos, además de resolver regresiones históricas y el token reutilizable del worker de catalogación.
