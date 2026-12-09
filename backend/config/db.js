
const mongoose = require('mongoose');

// esta funcion se encarga de conectar el proyecto con mongodb
const conectarDB = async () => {
    try {
        // primero revisamos si tenemos la direccion de la base de datos configurada
        if (!process.env.MONGODB_URI) {
            throw new Error('No se encontro MONGODB_URI en el archivo .env');
        }

        // aqui realizamos la conexion usando la direccion que tenemos en el .env
        await mongoose.connect(process.env.MONGODB_URI);

        // si llegamos hasta aqui, significa que la conexion se realizo correctamente
        console.log('Conexion exitosa con MongoDB');

    } catch (error) {
        // si ocurre algun problema, mostramos el error para saber que paso
        console.error('Error al conectar con MongoDB:', error.message);

        // detenemos el servidor porque sin la base de datos no podemos trabajar correctamente
        process.exit(1);
    }
};

// exportamos la funcion para poder utilizarla desde app.js
module.exports = conectarDB;
