const express = require('express');
const router = express.Router();

// Aquí importo las funciones del controlador de productos.
const {
    obtenerProductos,
    obtenerProducto,
    crearProducto,
    actualizarProducto,
    eliminarProducto
} = require('../controllers/productoController');

// Aquí importo los middleware para proteger las rutas.
const verificarToken = require('../middlewares/auth');
const verificarRol = require('../middlewares/rol');
const subirImagen = require('../middlewares/upload');

// Aquí permito consultar los productos del catálogo.
router.get('/', obtenerProductos);
router.get('/:id', obtenerProducto);

// Aquí protejo las rutas que permiten administrar los productos.
router.post(
    '/',
    verificarToken,
    verificarRol('admin'),
    subirImagen,
    crearProducto
);

router.put(
    '/:id',
    verificarToken,
    verificarRol('admin'),
    subirImagen,
    actualizarProducto
);

router.delete(
    '/:id',
    verificarToken,
    verificarRol('admin'),
    eliminarProducto
);

module.exports = router;