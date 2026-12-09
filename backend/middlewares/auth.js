const jwt = require('jsonwebtoken');

// esta funcion comprueba si el usuario tiene un token valido
const verificarToken = (req, res, next) => {
    try {
        // obtenemos el token que llega en los encabezados de la solicitud
        const authHeader = req.headers.authorization;

        // revisamos si el encabezado existe y tiene el formato esperado
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                mensaje: 'No tienes autorizacion para acceder'
            });
        }

        const token = authHeader.split(' ')[1];

        // verificamos el token utilizando la clave secreta del archivo .env
        const usuario = jwt.verify(token, process.env.JWT_SECRET);

        req.usuario = usuario;
        next();

    } catch (error) {
        // si el token no es valido o ya expiro, rechazamos la solicitud
        return res.status(401).json({
            mensaje: 'El token no es valido o ha expirado'
        });
    }
};

// exportamos la funcion para utilizarla en las rutas protegidas
module.exports = verificarToken;
