const actualizarNavegacion = () => {
    let usuario = null;
    try {
        usuario = obtenerUsuario();
    } catch (error) {
        usuario = null;
    }

    const rolActual = usuario?.rol || 'invitado';
    document.querySelectorAll('[data-solo]').forEach((elemento) => {
        const rolesPermitidos = elemento.dataset.solo.split(/\s+/);
        elemento.hidden = !rolesPermitidos.includes(rolActual);
    });

    const botonSalir = document.getElementById('salir');
    if (botonSalir && typeof cerrarSesion === 'function') {
        botonSalir.addEventListener('click', cerrarSesion);
    }
};

document.addEventListener('DOMContentLoaded', actualizarNavegacion);
