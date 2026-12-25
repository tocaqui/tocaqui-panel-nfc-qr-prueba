# Destinos de Wi-Fi y pagos

El identificador de la tarjeta y su enlace canónico no cambian. Los nuevos destinos conservan `functionType: custom_url` y distinguen el tipo por el enlace; así funcionan también con registros antiguos. No hay migraciones ni cambios de permisos.

- **Wi-Fi de invitados:** nombre de red, contraseña WPA/WPA2/WPA3 personal o red abierta, y confirmación expresa de que el acceso es público. El enlace lleva datos de invitados en el fragmento, no en la consulta. Es compartible, no cifrado ni privado. No usar redes domésticas, internas o administrativas. El enlace dinámico requiere internet; la página ofrece instrucciones, copia y un QR directo que se genera localmente, sin servicio externo. Imprimir el QR directo por separado si se necesita acceso sin internet; su configuración no es dinámica.
- **Enlace de pago:** utiliza el link generado por el comercio en Mercado Pago. El formato valida HTTPS, dominio oficial y ruta. No verifica el comercio, no inicia un cargo, no registra ni confirma pagos. Verificar que el enlace corresponda al negocio antes de activar.

En el panel de fabricación: Activar tarjeta → Destino de la tarjeta. También se ofrecen ambos destinos en activación por lote. En el activador: seleccionar negocio y tarjeta → Cambiar destino y opciones. Las tarjetas existentes no se modifican hasta una activación autorizada explícita.
