require('dotenv').config();

const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const Producto = require('./models/Producto');
const Usuario = require('./models/Usuario');

const productosIniciales = [
    {
        nombre: 'Tarta de frutos rojos',
        descripcion: 'Tarta artesanal cubierta con una selección de frutos rojos.',
        precio: 1250,
        categoria: 'Pasteles',
        stock: 10,
        imagen: 'uploads/tarta-frutos-rojos.jpg'
    },
    {
        nombre: 'Pastel de fresa con crema',
        descripcion: 'Bizcocho suave con fresas y crema.',
        precio: 1500,
        categoria: 'Pasteles',
        stock: 8,
        imagen: 'uploads/pastel-fresa-crema.jpg'
    },
    {
        nombre: 'Galletas con chispas',
        descripcion: 'Galletas horneadas con chispas de chocolate.',
        precio: 250,
        categoria: 'Galletas',
        stock: 24,
        imagen: 'uploads/galletas-chispas.jpg'
    },
    {
        nombre: 'Cupcake de vainilla',
        descripcion: 'Cupcake de vainilla con cobertura cremosa.',
        precio: 180,
        categoria: 'Cupcakes',
        stock: 18,
        imagen: 'uploads/cupcake-vainilla.jpg'
    },
    {
        nombre: 'Cheesecake de fresa',
        descripcion: 'Cheesecake cremoso con cubierta de fresa.',
        precio: 1350,
        categoria: 'Postres',
        stock: 8,
        imagen: 'uploads/cheesecake-fresa.jpg'
    },
    {
        nombre: 'Caja de regalo Krumbl',
        descripcion: 'Selección de dulces artesanales lista para regalar.',
        precio: 1200,
        categoria: 'Especiales',
        stock: 6,
        imagen: 'uploads/caja-regalo-krumbl.jpg'
    }
];

// Aquí defino los usuarios de prueba; estas credenciales se anotan en el README y en el informe.
const usuariosIniciales = [
    {
        nombre: 'Administradora Krumbl',
        email: 'admin@krumbl.test',
        password: 'admin123',
        rol: 'admin'
    },
    {
        nombre: 'Cliente de prueba',
        email: 'cliente@krumbl.test',
        password: 'cliente123',
        rol: 'cliente'
    }
];

const ejecutarSeed = async () => {
    try {
        if (!process.env.MONGODB_URI) {
            throw new Error('Falta MONGODB_URI en backend/.env');
        }

        await mongoose.connect(process.env.MONGODB_URI);

        // Aquí borro los datos anteriores para que no se dupliquen al ejecutar el seed varias veces.
        await Producto.deleteMany({});
        await Usuario.deleteMany({});
        await mongoose.connection.collection('pedidos').deleteMany({});

        await Producto.insertMany(productosIniciales);

        // Aquí creo los usuarios con la contraseña encriptada con bcryptjs.
        for (const usuario of usuariosIniciales) {
            await Usuario.create({
                ...usuario,
                password: await bcrypt.hash(usuario.password, 10)
            });
        }

        console.log(`Seed completado: ${usuariosIniciales.length} usuarios y ${productosIniciales.length} productos.`);
    } catch (error) {
        console.error('No se pudo completar el seed:', error.message);
        process.exitCode = 1;
    } finally {
        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
        }
    }
};

ejecutarSeed();