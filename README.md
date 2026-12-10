# Proyecto final - Tienda en línea

## Preparar la cuenta administradora y el catálogo

1. En `backend/.env`, configura `MONGODB_URI`, `JWT_SECRET`, `ADMIN_NAME`,
   `ADMIN_EMAIL` y una `ADMIN_PASSWORD` segura de al menos 12 caracteres.
   `backend/.env.example` muestra el formato. No compartas ni subas `.env`.
2. Desde la carpeta `backend`, ejecuta:

   ```bash
   npm run seed
   ```

   El seed crea o actualiza esa cuenta como `admin` y agrega los seis productos
   de muestra con sus fotos de `backend/uploads`. Se puede volver a ejecutar sin
   duplicar esos productos.
3. Inicia sesión con el correo y la contraseña configurados. El login abre el
   panel `frontend/adminProductos.html`.

El formulario público de registro no acepta roles para evitar que un visitante
se asigne permisos de administrador.
