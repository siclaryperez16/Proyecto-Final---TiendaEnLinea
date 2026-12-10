
document.addEventListener('DOMContentLoaded', () => {

    const formularioRegistro = document.getElementById('form-registro');

    if (!formularioRegistro) return;

    formularioRegistro.addEventListener('submit', async (event) => {

        event.preventDefault();

        const nombre = document.getElementById('nombre').value.trim();
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;

        try {
            const datos = await apiFetch('/auth/registro', {
                method: 'POST',
                body: JSON.stringify({ nombre, email, password })
            });

            alert(datos.mensaje || 'Tu cuenta se ha creado correctamente.');

            window.location.href = 'login.html';

        } catch (error) {
            alert(error.message);
        }
    });
});
