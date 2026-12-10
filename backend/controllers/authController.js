
// aqui importamos las herramientas que necesitamos para la autenticacion
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');

// esta funcion permite registrar nuevos usuarios
const registrarUsuario = async (req, res) => {
    try {
        
        const { nombre, email, password } = req.body;

        if (!nombre || !email || !password) {
            return res.status(400).json({
                mensaje: 'Todos los campos son obligatorios'
            });
        }

        // revisamos que el correo tenga un formato valido
        const emailNormalizado = email.trim().toLowerCase();
        const formatoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!formatoEmail.test(emailNormalizado)) {
            return res.status(400).json({
                mensaje: 'El correo electronico no es valido'
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                mensaje: 'La contraseña debe tener al menos 6 caracteres'
            });
        }

        const usuarioExistente = await Usuario.findOne({
            email: emailNormalizado
        });

        if (usuarioExistente) {
            return res.status(409).json({
                mensaje: 'Este correo ya esta registrado'
            });
        }

        const passwordEncriptada = await bcrypt.hash(password, 10);

        const nuevoUsuario = new Usuario({
            nombre: nombre.trim(),
            email: emailNormalizado,
            password: passwordEncriptada
        });

        await nuevoUsuario.save();

        return res.status(201).json({
            mensaje: 'Usuario registrado correctamente',
            usuario: {
                id: nuevoUsuario._id,
                nombre: nuevoUsuario.nombre,
                email: nuevoUsuario.email,
                rol: nuevoUsuario.rol
            }
        });

    } catch (error) {
        console.error('Error al registrar usuario:', error);

        return res.status(500).json({
            mensaje: 'Error al registrar el usuario'
        });
    }
};

// esta funcion permite iniciar sesion a los usuarios registrados
const iniciarSesion = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                mensaje: 'El correo y la contraseña son obligatorios'
            });
        }

        const emailNormalizado = email.trim().toLowerCase();

        const usuario = await Usuario.findOne({
            email: emailNormalizado
        });

        if (!usuario || !(await bcrypt.compare(password, usuario.password))) {
            return res.status(401).json({
                mensaje: 'Correo o contraseña incorrectos'
            });
        }

        const token = jwt.sign(
            {
                id: usuario._id,
                rol: usuario.rol
            },
            process.env.JWT_SECRET,
            {
                expiresIn: '1d'
            }
        );

        return res.status(200).json({
            mensaje: 'Inicio de sesion exitoso',
            token,
            usuario: {
                id: usuario._id,
                nombre: usuario.nombre,
                email: usuario.email,
                rol: usuario.rol
            }
        });

    } catch (error) {
        console.error('Error al iniciar sesion:', error);

        return res.status(500).json({
            mensaje: 'Error al iniciar sesion'
        });
    }
};

// exportamos las dos funciones para conectarlas con las rutas
module.exports = {
    registrarUsuario,
    iniciarSesion
};
