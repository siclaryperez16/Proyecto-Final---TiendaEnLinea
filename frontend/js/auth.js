
// aqui guardamos los datos del usuario cuando inicia sesion
const guardarSesion = (datos) => {
    localStorage.setItem('token', datos.token);
    localStorage.setItem('usuario', JSON.stringify(datos.usuario));
};

const obtenerToken = () => {
    return localStorage.getItem('token');
};

const obtenerUsuario = () => {
    const usuario = localStorage.getItem('usuario');

    return usuario ? JSON.parse(usuario) : null;
};

const estaAutenticado = () => {
    return obtenerToken() !== null;
};

const exigirSesion = () => {
    if (!estaAutenticado()) {
        window.location.href = 'login.html';
    }
};

const exigirAdmin = () => {
    const usuario = obtenerUsuario();

    if (!estaAutenticado() || usuario?.rol !== 'admin') {
        window.location.href = 'login.html';
    }
};

const cerrarSesion = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');

    // despues de cerrar sesion enviamos al usuario al login
    window.location.href = 'login.html';
};
