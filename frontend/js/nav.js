// aqui comprobamos quien inicio sesion para mostrar las opciones correspondientes
const actualizarNavegacion = () => {
    const usuario = obtenerUsuario();

    const menuUsuario = document.getElementById('menu-usuario');
    const menuInvitado = document.getElementById('menu-invitado');
    const menuAdmin = document.getElementById('menu-admin');

    // si no existe una sesion, mostramos las opciones para invitados
    if (!estaAutenticado() || !usuario) {
        if (menuUsuario) menuUsuario.style.display = 'none';
        if (menuAdmin) menuAdmin.style.display = 'none';
        if (menuInvitado) menuInvitado.style.display = 'block';
        return;
    }

    if (menuInvitado) menuInvitado.style.display = 'none';
    if (menuUsuario) menuUsuario.style.display = 'block';

    // solamente los administradores pueden ver el menu de administracion
    if (menuAdmin) {
        menuAdmin.style.display = usuario.rol === 'admin' ? 'block' : 'none';
    }
};

document.addEventListener('DOMContentLoaded', actualizarNavegacion);
