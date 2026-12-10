
document.addEventListener('DOMContentLoaded', () => {

    // obtenemos el formulario de inicio de sesion
    const formularioLogin = document.getElementById('form-login');

    if (!formularioLogin) return;

    formularioLogin.addEventListener('submit', async (event) => {

        event.preventDefault();

        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;

        try {
            const datos = await apiFetch('/auth/login', {
                method: 'POST',
                body: JSON.stringify({ email, password })
            });

            guardarSesion(datos);

            alert('Bienvenido/a. Has iniciado sesion correctamente.');

            window.location.href = datos.usuario.rol === 'admin'
                ? 'adminProductos.html'
                : 'index.html';

        } catch (error) {
            // mostramos el mensaje si los datos no son correctos
            alert(error.message);
        }
    });
});
