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
router.get('/mis_Pedidos', auth, rol('cliente'), misPedidos)

//administrador
router.get('/', auth, rol('administrador'), listarPedidos)  
router.put('/:id', auth, rol('administrador'), cambiarEstado)

module.exports = router;