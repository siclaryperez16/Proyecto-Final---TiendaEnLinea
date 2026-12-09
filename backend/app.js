
// aqui importamos las herramientas que necesitamos para crear el servidor
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();

// importamos la funcion que conecta con mongodb
const conectarDB = require('./config/db');

// importamos las rutas de cada parte del proyecto
const authRoutes = require('./routes/authRoutes');
const productoRoutes = require('./routes/productoRoutes');
const pedidoRoutes = require('./routes/pedidoRoutes');

// creamos la aplicacion de express
const app = express();

// permitimos que el frontend pueda comunicarse con el backend
app.use(cors());

// esto permite recibir y entender los datos que llegan en formato json
app.use(express.json());

// permitimos acceder a las imagenes que se guarden en la carpeta uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// conectamos las rutas de cada parte del proyecto
app.use('/auth', authRoutes);
app.use('/productos', productoRoutes);
app.use('/pedidos', pedidoRoutes);

// definimos el puerto donde se ejecutara el servidor
const PORT = process.env.PORT || 3000;

// iniciamos el servidor despues de conectar con mongodb
const iniciarServidor = async () => {
    try {
        // esperamos a que la base de datos se conecte correctamente
        await conectarDB();

        // cuando la conexion este lista, ponemos el servidor a funcionar
        app.listen(PORT, () => {
            console.log(`Servidor funcionando en http://localhost:${PORT}`);
        });

    } catch (error) {
        // mostramos cualquier problema que ocurra al iniciar el servidor
        console.error('Error al iniciar el servidor:', error.message);
    }
};
iniciarServidor();
