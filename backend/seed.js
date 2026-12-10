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

const validarConfiguracionAdmin = () => {
    const nombre = String(process.env.ADMIN_NAME || '').trim();
    const email = String(process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    const password = String(process.env.ADMIN_PASSWORD || '');

    if (!nombre || !email || !password) {
        throw new Error('Configura ADMIN_NAME, ADMIN_EMAIL y ADMIN_PASSWORD en backend/.env');
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw new Error('ADMIN_EMAIL debe ser un correo válido');
    }
    if (password.length < 12) {
        throw new Error('ADMIN_PASSWORD debe tener al menos 12 caracteres');
    }

    return { nombre, email, password };
};

const ejecutarSeed = async () => {
    try {
        const admin = validarConfiguracionAdmin();
        if (!process.env.MONGODB_URI) {
            throw new Error('Falta MONGODB_URI en backend/.env');
        }

        await mongoose.connect(process.env.MONGODB_URI);

        const passwordHash = await bcrypt.hash(admin.password, 12);
        await Usuario.findOneAndUpdate(
            { email: admin.email },
            {
                $set: {
                    nombre: admin.nombre,
                    email: admin.email,
                    password: passwordHash,
                    rol: 'admin'
                }
            },
            { upsert: true, returnDocument: 'after', runValidators: true, setDefaultsOnInsert: true }
        );

        for (const producto of productosIniciales) {
            await Producto.findOneAndUpdate(
                { nombre: producto.nombre },
                { $set: producto },
                { upsert: true, returnDocument: 'after', runValidators: true, setDefaultsOnInsert: true }
            );
        }

        console.log(`Seed completado: 1 administrador y ${productosIniciales.length} productos.`);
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
