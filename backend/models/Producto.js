const mongoose = require('mongoose');

// Aquí defino las categorías que tendrá nuestra pastelería.
const categorias = [
    'Pasteles',
    'Cupcakes',
    'Galletas',
    'Postres',
    'Especiales'
];

// Aquí establezco la estructura de los productos en MongoDB.
const productoSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: [true, 'El nombre del producto es obligatorio'],
        trim: true
    },
    descripcion: {
        type: String,
        required: [true, 'La descripción es obligatoria'],
        trim: true
    },
    precio: {
        type: Number,
        required: [true, 'El precio es obligatorio'],
        min: [0.01, 'El precio debe ser mayor que cero']
    },
    categoria: {
        type: String,
        required: [true, 'La categoría es obligatoria'],
        enum: {
            values: categorias,
            message: 'La categoría seleccionada no es válida'
        }
    },
    stock: {
        type: Number,
        required: [true, 'El stock es obligatorio'],
        min: [0, 'El stock no puede ser negativo'],
        validate: {
            validator: Number.isInteger,
            message: 'El stock debe ser un número entero'
        }
    },
    imagen: {
        type: String,
        required: true,
        default: 'uploads/sin-imagen.png'
    },
    fechaCreacion: {
        type: Date,
        default: Date.now
    }
});

// Aquí creo el modelo para trabajar con los productos.
const Producto = mongoose.model('Producto', productoSchema);

module.exports = Producto;