
// aqui creamos una funcion para comunicarnos con el backend
const apiFetch = async (ruta, opciones = {}) => {
    try {
        const respuesta = await fetch(`${API_URL}${ruta}`, {
            ...opciones,
            headers: {
                'Content-Type': 'application/json',
                ...opciones.headers
            }
        });

        // convertimos la respuesta del servidor a formato json
        const datos = await respuesta.json();

        // si ocurre algun error, mostramos el mensaje 
        if (!respuesta.ok) {
            throw new Error(datos.mensaje || 'Ocurrio un error en la solicitud');
        }
       return datos;

    } catch (error) {
        console.error('Error al comunicarse con el servidor:', error.message);
        throw error;
    }
};
