
// Aquí obtengo los elementos del HTML que voy a utilizar.
const formularioProducto = document.getElementById('form-producto');
const productoId = document.getElementById('producto-id');
const nombreProducto = document.getElementById('nombre-producto');
const categoriaProducto = document.getElementById('categoria-producto');
const precioProducto = document.getElementById('precio-producto');
const stockProducto = document.getElementById('stock-producto');
const descripcionProducto = document.getElementById('descripcion-producto');
const imagenProducto = document.getElementById('imagen-producto');
const vistaPrevia = document.getElementById('vista-previa');
const mensajeAdmin = document.getElementById('mensaje-admin');
const tablaProductos = document.getElementById('tabla-productos');
const tituloFormulario = document.getElementById('titulo-form-producto');
const botonGuardar = document.getElementById('boton-guardar');
const cancelarEdicion = document.getElementById('cancelar-edicion');
const botonSalir = document.getElementById('salir');

// Aquí guardo los productos que se muestran en la tabla.
let productos = [];

// Aquí guardo la dirección de la API.
const RUTA_PRODUCTOS = `${API_URL}/productos`;

// Aquí convierto los precios al formato de pesos dominicanos.
const formatearPrecio = (precio) => {
    return Number(precio).toLocaleString('es-DO', {
        style: 'currency',
        currency: 'DOP',
        minimumFractionDigits: 2
    });
};

// Aquí preparo la dirección de las imágenes guardadas con Multer.
const obtenerImagen = (imagen) => {
    if (!imagen) {
        return './img/sin-imagen.jpg';
    }

    if (imagen.startsWith('http://') || imagen.startsWith('https://')) {
        return imagen;
    }

    return `${API_URL}/${imagen.replace(/^\/+/, '')}`;
};

// Aquí muestro los mensajes del formulario.
const mostrarMensaje = (mensaje, tipo = '') => {
    mensajeAdmin.textContent = mensaje;
    mensajeAdmin.className = 'mensaje-formulario';

    if (tipo) {
        mensajeAdmin.classList.add(tipo);
    }
};

// Aquí obtengo el token que guardé al iniciar sesión.
const obtenerTokenAdmin = () => {
    return localStorage.getItem('token');
};

// Aquí preparo las opciones para las solicitudes protegidas.
const obtenerEncabezados = () => {
    const token = obtenerTokenAdmin();

    if (!token) {
        throw new Error('Tu sesión ha terminado. Inicia sesión nuevamente.');
    }

    return {
        Authorization: `Bearer ${token}`
    };
};

// Aquí consulto los productos registrados en el backend.
const cargarProductos = async () => {
    try {
        tablaProductos.innerHTML = `
            <tr>
                <td colspan="6">Cargando productos...</td>
            </tr>
        `;

        const respuesta = await fetch(RUTA_PRODUCTOS);

        const datos = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(datos.mensaje || datos.message || datos.error || 'No se pudieron cargar los productos.');
        }

        productos = Array.isArray(datos) ? datos : [];

        mostrarProductos();

    } catch (error) {
        console.error('Error al cargar los productos:', error);

        tablaProductos.innerHTML = `
            <tr>
                <td colspan="6">No se pudieron cargar los productos.</td>
            </tr>
        `;
    }
};

// Aquí creo una fila para cada producto.
const crearFilaProducto = (producto) => {
    const fila = document.createElement('tr');

    // Aquí preparo la fotografía del producto.
    const celdaFoto = document.createElement('td');
    const imagen = document.createElement('img');

    imagen.src = obtenerImagen(producto.imagen);
    imagen.alt = producto.nombre || 'Producto';
    imagen.classList.add('imagen-tabla');

    // Si la fotografía no carga, utilizo la imagen predeterminada.
    imagen.onerror = () => {
        imagen.onerror = null;
        imagen.src = './img/sin-imagen.jpg';
    };

    celdaFoto.appendChild(imagen);

    // Aquí muestro el nombre del producto.
    const celdaNombre = document.createElement('td');
    celdaNombre.textContent = producto.nombre;

    // Aquí muestro su categoría.
    const celdaCategoria = document.createElement('td');
    celdaCategoria.textContent = producto.categoria;

    // Aquí muestro su precio.
    const celdaPrecio = document.createElement('td');
    celdaPrecio.textContent = formatearPrecio(producto.precio);

    // Aquí muestro las unidades disponibles.
    const celdaStock = document.createElement('td');
    celdaStock.textContent = producto.stock;

    // Aquí preparo los botones para editar y eliminar.
    const celdaAcciones = document.createElement('td');

    const botonEditar = document.createElement('button');
    botonEditar.type = 'button';
    botonEditar.textContent = 'Editar';
    botonEditar.classList.add('boton-editar');
    botonEditar.addEventListener('click', () => editarProducto(producto._id));

    const botonEliminar = document.createElement('button');
    botonEliminar.type = 'button';
    botonEliminar.textContent = 'Eliminar';
    botonEliminar.classList.add('boton-eliminar');
    botonEliminar.addEventListener('click', () => eliminarProducto(producto._id));

    celdaAcciones.append(botonEditar, botonEliminar);

    // Aquí organizo toda la información de la fila.
    fila.append(
        celdaFoto,
        celdaNombre,
        celdaCategoria,
        celdaPrecio,
        celdaStock,
        celdaAcciones
    );

    return fila;
};

// Aquí muestro todos los productos en la tabla.
const mostrarProductos = () => {
    tablaProductos.replaceChildren();

    if (productos.length === 0) {
        tablaProductos.innerHTML = `
            <tr>
                <td colspan="6">Todavía no hay productos registrados.</td>
            </tr>
        `;
        return;
    }

    productos.forEach((producto) => {
        tablaProductos.appendChild(crearFilaProducto(producto));
    });
};

// Aquí muestro una vista previa cuando selecciono una fotografía.
imagenProducto.addEventListener('change', () => {
    const archivo = imagenProducto.files[0];

    if (!archivo) {
        return;
    }

    const formatosPermitidos = [
        'image/jpeg',
        'image/png',
        'image/webp'
    ];

    if (!formatosPermitidos.includes(archivo.type)) {
        mostrarMensaje('Selecciona una imagen JPG, PNG o WEBP.', 'error');
        imagenProducto.value = '';
        return;
    }

    if (archivo.size > 5 * 1024 * 1024) {
        mostrarMensaje('La imagen no puede superar los 5 MB.', 'error');
        imagenProducto.value = '';
        return;
    }

    // Aquí muestro la fotografía seleccionada.
    vistaPrevia.src = URL.createObjectURL(archivo);
    vistaPrevia.hidden = false;

    mostrarMensaje('');
});

// Aquí guardo un producto nuevo o actualizo uno existente.
formularioProducto.addEventListener('submit', async (evento) => {
    evento.preventDefault();

    try {
        const token = obtenerEncabezados();

        // Aquí valido que los campos tengan información correcta.
        const precio = Number(precioProducto.value);
        const stock = Number(stockProducto.value);

        if (precio <= 0 || !Number.isFinite(precio)) {
            mostrarMensaje('El precio debe ser mayor que cero.', 'error');
            return;
        }

        if (!Number.isInteger(stock) || stock < 0) {
            mostrarMensaje('El stock debe ser un número entero mayor o igual a cero.', 'error');
            return;
        }

        // Aquí preparo los datos para enviarlos mediante Multer.
        const datosProducto = new FormData();

        datosProducto.append('nombre', nombreProducto.value.trim());
        datosProducto.append('categoria', categoriaProducto.value);
        datosProducto.append('precio', precio);
        datosProducto.append('stock', stock);
        datosProducto.append('descripcion', descripcionProducto.value.trim());

        // Solo envío una fotografía cuando selecciono una nueva.
        if (imagenProducto.files[0]) {
            datosProducto.append('imagen', imagenProducto.files[0]);
        }

        const id = productoId.value;

        // Aquí identifico si estoy creando o editando un producto.
        const metodo = id ? 'PUT' : 'POST';
        const ruta = id ? `${RUTA_PRODUCTOS}/${id}` : RUTA_PRODUCTOS;

        botonGuardar.disabled = true;
        botonGuardar.textContent = id ? 'Actualizando...' : 'Guardando...';

        // Aquí envío los datos y la fotografía al backend.
        const respuesta = await fetch(ruta, {
            method: metodo,
            headers: token,
            body: datosProducto
        });

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(resultado.mensaje || 'No se pudo guardar el producto.');
        }

        mostrarMensaje(
            id ? 'Producto actualizado correctamente.' : 'Producto registrado correctamente.',
            'exito'
        );

        // Aquí limpio el formulario y actualizo la tabla.
        limpiarFormulario();
        await cargarProductos();

    } catch (error) {
        console.error('Error al guardar el producto:', error);
        mostrarMensaje(error.message, 'error');

    } finally {
        botonGuardar.disabled = false;
        botonGuardar.textContent = productoId.value
            ? 'Actualizar producto'
            : 'Guardar producto';
    }
});

// Aquí cargo los datos de un producto en el formulario para editarlo.
const editarProducto = (id) => {
    const producto = productos.find((elemento) => elemento._id === id);

    if (!producto) {
        mostrarMensaje('No se encontró el producto seleccionado.', 'error');
        return;
    }

    productoId.value = producto._id;
    nombreProducto.value = producto.nombre;
    categoriaProducto.value = producto.categoria;
    precioProducto.value = producto.precio;
    stockProducto.value = producto.stock;
    descripcionProducto.value = producto.descripcion;

    // Aquí muestro la fotografía que tiene guardada el producto.
    vistaPrevia.src = obtenerImagen(producto.imagen);
    vistaPrevia.hidden = false;

    tituloFormulario.textContent = 'Editar producto';
    botonGuardar.textContent = 'Actualizar producto';

    mostrarMensaje('Estás editando un producto.', 'exito');

    // Aquí llevo el formulario a la vista para facilitar la edición.
    formularioProducto.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
    });
};

// Aquí elimino un producto después de confirmar la acción.
const eliminarProducto = async (id) => {
    const producto = productos.find((elemento) => elemento._id === id);

    if (!producto) {
        mostrarMensaje('No se encontró el producto seleccionado.', 'error');
        return;
    }

    const confirmar = window.confirm(
        `¿Estás segura de que deseas eliminar "${producto.nombre}"?`
    );

    if (!confirmar) {
        return;
    }

    try {
        const respuesta = await fetch(`${RUTA_PRODUCTOS}/${id}`, {
            method: 'DELETE',
            headers: obtenerEncabezados()
        });

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(resultado.mensaje || 'No se pudo eliminar el producto.');
        }

        mostrarMensaje('Producto eliminado correctamente.', 'exito');

        // Aquí actualizo la tabla después de eliminarlo.
        await cargarProductos();

    } catch (error) {
        console.error('Error al eliminar el producto:', error);
        mostrarMensaje(error.message, 'error');
    }
};

// Aquí limpio el formulario y restablezco su estado inicial.
const limpiarFormulario = () => {
    formularioProducto.reset();

    productoId.value = '';
    vistaPrevia.removeAttribute('src');
    vistaPrevia.hidden = true;

    tituloFormulario.textContent = 'Agregar producto';
    botonGuardar.textContent = 'Guardar producto';

    mostrarMensaje('');
};

// Aquí detecto cuando se presiona el botón de limpiar.
cancelarEdicion.addEventListener('click', () => {
    limpiarFormulario();
});

// Aquí cierro la sesión del administrador.
if (botonSalir) {
    botonSalir.addEventListener('click', () => {
        const confirmar = window.confirm('¿Deseas cerrar tu sesión?');

        if (!confirmar) {
            return;
        }

        localStorage.removeItem('token');
        localStorage.removeItem('usuario');

        window.location.href = './login.html';
    });
}

// Aquí compruebo que exista una sesión antes de cargar el panel.
const iniciarPanel = () => {
    if (!obtenerTokenAdmin()) {
        window.location.href = './login.html';
        return;
    }

    cargarProductos();
};

// Aquí inicio el panel de administración.
iniciarPanel();
