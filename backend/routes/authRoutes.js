const express = require('express');
const {
    registrarUsuario,
    iniciarSesion
} = require('../controllers/authController');

// creamos el router para organizar las rutas de autenticacion
const router = express.Router();

router.post('/registro', registrarUsuario);
router.post('/login', iniciarSesion);

// exportamos las rutas para conectarlas con app.js
module.exports = router;
