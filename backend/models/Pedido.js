
const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
  producto: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Producto',
    required: [true, 'El producto es obligatorio']
  },
  nombre: {
    type: String,
    required: [true, 'El nombre del producto es obligatorio'],
    trim: true
  },
  precio: {
    type: Number,
    required: [true, 'El precio del producto es obligatorio'],
    min: [0, 'El precio del producto no puede ser negativo']
  },
  cantidad: {
    type: Number,
    required: [true, 'La cantidad del producto es obligatoria'],
    min: [1, 'La cantidad minima debe ser 1'],
    validate: {
      validator: Number.isInteger,
      message: 'La cantidad debe ser un número entero'
     }
  }
}, { _id: false });

const pedidoSchema = new mongoose.Schema({
    usuario:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuario',
        required: [true, 'El usuario es obligatorio']
    },
    items: {
        type: [itemSchema],
        required: [true, 'Los items son obligatorios'],
        validate: {
            validator: (items) => Array.isArray(items) && items.length > 0,
            message: 'El precio debe tener al menos un producto'
        }
    },
    total: {
        type: Number,
        required: [true, 'El total es obligatorio'],
        min: [0, 'El total no puede ser negativo']
    },
    estado: {
        type: String,
        required:[true, 'El estado es obligatorio'],
        enum: {
            values: ['pendiente', 'enviado', 'entregado', 'cancelado'],
            message: 'Estado invalido'  
        },
        default: 'pendiente'
    },
    fecha: {
        type: Date,
        required:[true,'La fecha es obligatoria'],
        default: Date.now
    }
   },
   {strict: 'throw'}
);

pedidoSchema.pre('validate', function(next) {
    if (Array.isArray(this.items) && this.items.length > 0 && typeof this.total ===
 'number') {
    const suma = this.items.reduce((acc, i) => acc + i.precio * i.cantidad, 0)
    if(Math.abs(suma - this.total) > 0.01) {
        this.invalidate('total', 'El total no coincide con la suma de los items');
    }
}
next();
});

const activarValidacionEnUpdate = function(next) {
    this.setOptions({ runValidators: true, new: true });
    next();
};

pedidoSchema.pre('findOneAndUpdate', activarValidacionEnUpdate);
pedidoSchema.pre('updateOne', activarValidacionEnUpdate);
pedidoSchema.pre('updateMany', activarValidacionEnUpdate);  

module.exports = mongoose.model('Pedido', pedidoSchema);