
// esta funcion revisa si el usuario tiene el rol permitido
const verificarRol = (...rolesPermitidos) => {
    return (req, res, next) => {
        // comprobamos que exista un usuario autenticado
        if (!req.usuario) {
            return res.status(401).json({
                mensaje: 'Debes iniciar sesion para poder continuar'
            });
        }

        // revisamos si el rol del usuario esta dentro de los permitidos
        if (!rolesPermitidos.includes(req.usuario.rol)) {
            return res.status(403).json({
                mensaje: 'No tienes permiso para realizar esta accion'
            });
        }
        next();
    };
};
module.exports = verificarRol;
