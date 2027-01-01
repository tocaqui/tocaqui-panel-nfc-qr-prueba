# Refuerzo de seguridad en producción — 2027-01-01

Migración aplicada: `20270101135419_workshop_owner_scope_and_activation_required_fields`.

- Protección de propietario en tarjetas, clientes y plantillas. Las modificaciones del mismo propietario conservan el contrato existente.
- Validación explícita de campos requeridos en los caminos de activación individual y masiva existentes.
- Pruebas locales sobre definiciones de funciones de producción y triggers existentes: 2/2 (las dos reproducciones fallaban antes de la corrección). Transacción de ensayo con tabla temporal y rollback verificado antes de aplicación.
- Postpublicación: tres triggers habilitados, funciones no ejecutables por anon/authenticated, 62 tarjetas, 44 plantillas y 0 clientes Studio, recuentos sin cambios. Peticiones sin autorización a taller y Loyalty 401; activación incompleta 400. Ningún dato real modificado durante la prueba.
- No cambios de frontend, Edge Functions, sesiones, credenciales, Vercel, Mercado Pago ni Mesa QA.

Para integrar el candidato MFA más adelante: esta migración ya está aplicada en producción. Las migraciones MFA no liberadas deben reordenarse posterior a esta para que el refuerzo legacy no sobrescriba la protección de MFA en entornos nuevos. Conservar esta migración exacta y los triggers.

El resto de la auditoría sigue en candidato, no certificado ni publicado. Falta validación MFA con proveedor real, dispositivos y restauración de respaldo; suite histórica de regresión pendiente.
