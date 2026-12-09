
// aqui importamos mongoose para poder crear el modelo de usuario
const mongoose = require('mongoose');

// creamos la estructura que tendran los usuarios en la base de datos
const usuarioSchema = new mongoose.Schema({
    // guardamos el nombre de la persona
    nombre: {
        type: String,
        required: true,
        trim: true
    },

    // guardamos el correo y evitamos que dos usuarios tengan el mismo
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    // aqui se guardara la contraseña protegida mediante un hash
    password: {
        type: String,
        required: true
    },

    // definimos si el usuario es cliente o administrador
    rol: {
        type: String,
        enum: ['cliente', 'admin'],
        default: 'cliente'
    },

    // registramos automaticamente la fecha de creacion del usuario
    fecha: {
        type: Date,
        default: Date.now
    }
});
const Usuario = mongoose.model('Usuario', usuarioSchema);
module.exports = Usuario;
