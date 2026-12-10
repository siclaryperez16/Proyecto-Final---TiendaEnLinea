const express = require('express');
const router = express.Router();

const {
    crearPedido,
    misPedidos, 
    listarPedidos,
    cambiarEstado
} = require('../controllers/pedidoController');

//Middleware para proteger rutas

const auth = require('../middlewares/auth');
const rol = require('../middlewares/rol');

//cliente

router.post('/', auth, rol('cliente'), crearPedido)
// Esta ruta específica debe ir antes de las rutas parametrizadas.
router.get('/mis-pedidos', auth, rol('cliente'), misPedidos)

//administrador
router.get('/', auth, rol('admin'), listarPedidos)
router.put('/:id/estado', auth, rol('admin'), cambiarEstado)

module.exports = router;
