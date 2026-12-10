# 🧁 Krumbl ♡ — Tienda en línea de repostería

## Descripción del proyecto

Krumbl es una tienda en línea de repostería artesanal donde los usuarios pueden conocer y adquirir diferentes productos dulces, como pasteles, cupcakes, galletas y postres.

Nuestro proyecto ofrece una experiencia sencilla y agradable, permitiendo a los clientes explorar los productos, gestionar sus compras y realizar pedidos desde una plataforma web.

Además, cuenta con un panel de administración para gestionar los productos y los pedidos de la tienda.

**Asignatura:** Programación Web — Full Stack  
**Docente:** Luis Soto

## Integrantes

| Integrante| Nombre        | Matrícula | Área principal |
| Persona 1 | Ruby Martínez | 2025-1034 | Autenticación, base del proyecto y documentación |
| Persona 2 | Siclary Pérez | 2025-1066 | Productos, catálogo y panel de productos |
| Persona 3 | Liss Espíritu | 2025'1193 | Carrito, pedidos y panel de pedidos |

## Enlaces del proyecto

- **Repositorio GitHub:** https://github.com/siclaryperez16/Proyecto-Final---TiendaEnLinea.git 


## Tecnologías utilizadas

- **HTML5:** estructura de las páginas.
- **CSS3:** diseño y estilos de la tienda.
- **JavaScript:** funcionalidades e interacción del frontend.
- **Node.js:** entorno de ejecución del backend.
- **Express:** creación del servidor y las rutas.
- **MongoDB:** almacenamiento de los datos.
- **Mongoose:** conexión y manejo de los modelos de MongoDB.
- **JWT:** autenticación de usuarios.
- **bcryptjs:** protección de las contraseñas.
- **Multer:** subida y almacenamiento de imágenes.
- **CORS:** comunicación entre el frontend y el backend.

## Identidad visual

Krumbl utiliza una identidad visual inspirada en la repostería artesanal, con tonos suaves y pastel:

| Color | Código |
| Rosa suave: `#FFF0F3` |
| Rosa pastel: `#E9C8D3` |
| Crema:  `#FFF9F0` |
| Frambuesa:  `#8A5368` |

## Requisitos previos

Para ejecutar el proyecto se necesita:

- Node.js versión 20 o superior (probado con Node.js 24.21.0).
- MongoDB Atlas o una instancia local de MongoDB.
- Una base de datos configurada y accesible antes de iniciar el servidor.
- Visual Studio Code o un editor de código similar.
- Un navegador moderno.
- Extensión Live Server de Visual Studio Code para abrir el frontend.

## Instalación y ejecución

### 1. Descomprimir el proyecto

Descomprimir el archivo ZIP en una ubicación de la computadora.

### 2. Abrir la carpeta del proyecto

Abrir la carpeta raíz del proyecto en Visual Studio Code.

### 3. Instalar las dependencias

Abrir una terminal y ejecutar:

```bash
cd backend
npm install
```

### 4. Configurar las variables de entorno

Dentro de la carpeta `backend`, crear un archivo llamado `.env`, tomando como referencia el archivo `.env.example`.

El archivo debe contener las siguientes variables:

```env
MONGODB_URI=tu_uri_de_mongodb
PORT=3000
JWT_SECRET=tu_clave_secreta
ADMIN_NAME=Administradora Krumbl
ADMIN_EMAIL=admin@krumbl.test
ADMIN_PASSWORD=KrumblAdmin123
```

Completar los valores con los datos correspondientes para conectar con MongoDB y configurar la autenticación.

**Importante:** utilizar una contraseña segura y mantener el archivo `.env` privado. No compartirlo ni incluirlo en el repositorio o en el ZIP de entrega.

### 5. Cargar los datos iniciales

Desde la carpeta "backend", ejecutar:

```bash
npm run seed
```

Este comando crea o actualiza el administrador y los seis productos iniciales de Krumbl.

El proceso utiliza las variables de entorno para configurar la cuenta administrativa y registra los productos definidos en `seed.js`.

**Importante:** el seed actualiza los registros que coinciden con el correo del administrador y los nombres de los productos iniciales. No elimina las demás cuentas, productos ni pedidos. Ejecutarlo únicamente en la base de datos correspondiente al proyecto.

### 6. Iniciar el servidor

Desde la carpeta `backend`, ejecutar:

```bash
npm run dev
```

Si todo está configurado correctamente, aparecerán mensajes como:

```text
Conexion exitosa con MongoDB
Servidor funcionando en http://localhost:3000
```

La terminal debe permanecer abierta mientras se utiliza la aplicación.

### 7. Abrir el frontend

Abrir la carpeta `frontend` y utilizar Live Server para ejecutar `index.html`.

La dirección del backend será:

```text
http://localhost:3000
```

Si se modifica el puerto en `.env`, también se debe actualizar `API_URL` en `frontend/js/config.js`.

## Credenciales de prueba

La cuenta de administrador se crea al ejecutar `npm run seed`, utilizando los datos configurados en el archivo `.env`.

| Rol | Email | Contraseña |
|---|---|---|
| Administrador | admin@krumbl.test | o1cq5hQjf_ClD0yS-INnh0G7zP0iJO8K |

**Cliente:** puede crear una cuenta desde el formulario de registro de la tienda.

Para utilizar las credenciales administrativas de esta tabla, las variables `ADMIN_EMAIL` y `ADMIN_PASSWORD` del archivo `.env` deben coincidir con los datos indicados.

## Variables de entorno

El archivo `backend/.env` contiene la configuración necesaria para conectar el proyecto.

| Variable | Descripción |
|---|---|
| `MONGODB_URI` | Dirección de conexión a MongoDB. |
| `PORT` | Puerto del servidor. |
| `JWT_SECRET` | Clave secreta para firmar los tokens. |
| `ADMIN_NAME` | Nombre de la cuenta administrativa. |
| `ADMIN_EMAIL` | Correo de la cuenta administrativa. |
| `ADMIN_PASSWORD` | Contraseña de la cuenta administrativa. |

El archivo `.env` contiene información privada y no se incluye en el repositorio ni en el ZIP de entrega.

Se incluye `.env.example` como plantilla para crear la configuración propia.

## Funcionalidades del proyecto

### Autenticación de usuarios

- Registro de usuarios.
- Inicio de sesión.
- Validación de credenciales.
- Contraseñas protegidas mediante bcryptjs.
- Autenticación mediante JSON Web Tokens (JWT).
- Identificación de usuarios según su rol.
- Almacenamiento de la sesión en Local Storage.

### Catálogo de productos

- Visualización de productos.
- Consulta de detalles.
- Organización por categorías.
- Búsqueda de productos.
- Administración de productos.
- Subida de fotografías de los productos.

### Carrito y pedidos

- Agregar productos al carrito.
- Gestionar los productos seleccionados.
- Crear pedidos.
- Consultar el historial de pedidos.
- Administrar el estado de los pedidos.

### Panel de administración

- Gestión de productos.
- Subida de fotografías.
- Consulta de pedidos.
- Actualización del estado de los pedidos.

## Endpoints de la API

Los siguientes endpoints forman parte de la API del proyecto:

| Método | Ruta | Acción | Acceso | Código HTTP de éxito |
|---|---|---|---|---|
| POST | `/auth/registro` | Registrar un cliente | Público | 201 |
| POST | `/auth/login` | Iniciar sesión | Público | 200 |
| GET | `/productos` | Listar productos | Público | 200 |
| GET | `/productos/:id` | Consultar un producto | Público | 200 |
| POST | `/productos` | Crear producto | Administrador | 201 |
| PUT | `/productos/:id` | Actualizar producto | Administrador | 200 |
| DELETE | `/productos/:id` | Eliminar producto | Administrador | 200 o 204, según la respuesta implementada |
| POST | `/pedidos` | Crear un pedido | Cliente | 201 |
| GET | `/pedidos/mis-pedidos` | Consultar historial | Cliente | 200 |
| GET | `/pedidos` | Consultar todos los pedidos | Administrador | 200 |
| PUT | `/pedidos/:id/estado` | Cambiar estado del pedido | Administrador | 200 |

### Códigos HTTP utilizados

- **200 OK:** solicitud realizada correctamente.
- **201 Created:** registro o recurso creado correctamente.
- **400 Bad Request:** datos incorrectos o incompletos.
- **401 Unauthorized:** falta autenticación o el token no es válido.
- **403 Forbidden:** el usuario no tiene permisos para realizar la operación.
- **404 Not Found:** recurso o ruta no encontrado.
- **409 Conflict:** conflicto con un registro existente, como un correo duplicado.

Los códigos de error dependen de la validación y del resultado de cada operación.

### Autenticación

Las rutas protegidas requieren enviar el token en el encabezado de la solicitud:

```http
Authorization: Bearer <token>
```

El token se obtiene al iniciar sesión mediante:

```http
POST /auth/login
```

El sistema utiliza los roles de usuario para controlar el acceso a las diferentes funcionalidades.

## Reglas de negocio y seguridad

- Todo registro público crea un usuario con rol `cliente`.
- El formulario de registro no permite asignar el rol de administrador.
- Las contraseñas se almacenan protegidas mediante bcryptjs.
- Las rutas protegidas requieren autenticación.
- Las operaciones administrativas comprueban el rol del usuario desde el backend.
- Al crear pedidos, el backend utiliza los precios almacenados en la base de datos y no confía en los valores enviados desde el navegador.
- El sistema comprueba que exista stock suficiente antes de confirmar una compra.
- Los clientes solamente pueden consultar sus propios pedidos.
- Los administradores pueden consultar y gestionar los pedidos de la tienda.

## Scripts disponibles

Los siguientes comandos se ejecutan desde la carpeta `backend`:

| Comando | Descripción |
|---|---|
| `npm install` | Instala las dependencias del proyecto. |
| `npm start` | Inicia el servidor con Node.js. |
| `npm run dev` | Inicia el servidor con Nodemon. |
| `npm run seed` | Crea o actualiza el administrador y los productos iniciales. |

## Estructura del proyecto

```text
Proyecto-Final---TiendaEnLinea/
│
├── README.md
├── .gitignore
│
├── backend/
│   ├── package.json
│   ├── package-lock.json
│   ├── .env.example
│   ├── app.js
│   ├── seed.js
│   │
│   ├── config/
│   │   └── db.js
│   │
│   ├── models/
│   │   ├── Usuario.js
│   │   ├── Producto.js
│   │   └── Pedido.js
│   │
│   ├── middlewares/
│   │   ├── auth.js
│   │   ├── rol.js
│   │   └── upload.js
│   │
│   ├── controllers/
│   ├── routes/
│   └── uploads/
│
└── frontend/
    ├── index.html
    ├── login.html
    ├── registro.html
    ├── producto.html
    ├── carrito.html
    ├── mispedidos.html
    ├── adminProductos.html
    ├── adminPedidos.html
    │
    ├── css/
    ├── js/
    └── img/
```

La carpeta `backend/uploads/` contiene las fotografías utilizadas por los productos de prueba. Estas imágenes deben incluirse en la entrega para que el catálogo pueda mostrarlas correctamente.

## Reparto del trabajo

- **Ruby:** autenticación de usuarios, JWT, roles, middlewares, configuración del servidor, frontend base y documentación.
- **Siclary:** productos, subida de fotografías, catálogo, detalle de productos y panel de administración de productos.
- **Liss:** carrito de compras, pedidos, historial de compras y panel de administración de pedidos.

## Consideraciones para la entrega

- Incluir todos los archivos necesarios para ejecutar el proyecto.
- Incluir `package.json` y `package-lock.json`.
- Incluir `.env.example`.
- Incluir las imágenes necesarias dentro de `backend/uploads/` y `frontend/img/`.
- No incluir `node_modules` en el ZIP.
- No incluir el archivo `.env` real.
- Comprobar que el proyecto funcione después de descomprimirlo e instalar sus dependencias.