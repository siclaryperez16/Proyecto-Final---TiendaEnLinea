
// Aquí obtengo los elementos del HTML que voy a utilizar.
const detalleProducto = document.getElementById('detalle-producto');
const mensajeDetalle = document.getElementById('mensaje-detalle');
const imagenProducto = document.getElementById('imagen-producto');
const categoriaProducto = document.getElementById('categoria-producto');
const nombreProducto = document.getElementById('nombre-producto');
const precioProducto = document.getElementById('precio-producto');
const descripcionProducto = document.getElementById('descripcion-producto');
const stockProducto = document.getElementById('stock-producto');
const formularioDetalle = document.getElementById('form-agregar-detalle');
const avisoAdminCompra = document.getElementById('admin-compra-bloqueada');
const cantidadProducto = document.getElementById('cantidad-producto');
const botonAgregarDetalle = document.getElementById('boton-agregar-detalle');
const esAdministrador = obtenerUsuario()?.rol === 'admin';

if (esAdministrador) {
    formularioDetalle.hidden = true;
    avisoAdminCompra.hidden = false;
}

// Aquí guardo el producto que se está consultando.
let productoActual = null;

// Convierto los precios al formato de pesos dominicanos.
const formatearPrecio = (precio) => {
    return Number(precio).toLocaleString('es-DO', {
        style: 'currency',
        currency: 'DOP',
        minimumFractionDigits: 2
    });
};

// Preparo la dirección de la imagen del producto.
const obtenerImagen = (imagen) => {
    if (!imagen) {
        return './img/sin-imagen.jpg';
    }

    if (imagen.startsWith('http://') || imagen.startsWith('https://')) {
        return imagen;
    }

    return `${API_URL}/${imagen.replace(/^\/+/, '')}`;
};

// Muestro los mensajes correspondientes en la página.
const mostrarMensaje = (mensaje) => {
    mensajeDetalle.textContent = mensaje;
    mensajeDetalle.hidden = false;
};

// Obtengo el identificador del producto desde la dirección de la página.
const obtenerIdProducto = () => {
    const parametros = new URLSearchParams(window.location.search);
    return parametros.get('id');
};

// Consulto el producto seleccionado en el backend.
const cargarDetalleProducto = async () => {
    try {
        const idProducto = obtenerIdProducto();

        if (!idProducto) {
            throw new Error('No se encontró el identificador del producto.');
        }

        // Aquí consulto los datos del producto seleccionado.
        productoActual = await apiFetch(`/productos/${encodeURIComponent(idProducto)}`);

        if (!productoActual || !productoActual._id) {
            throw new Error('No se encontró el producto solicitado.');
        }

        // Aquí muestro la información del producto.
        mostrarDetalleProducto();

    } catch (error) {
        console.error('Error al cargar el detalle:', error.message);

        detalleProducto.hidden = true;

        mostrarMensaje(
            'No pudimos cargar este producto. Es posible que ya no esté disponible.'
        );
    }
};

// Muestro los datos del producto en el HTML.
const mostrarDetalleProducto = () => {
    mensajeDetalle.hidden = true;
    detalleProducto.hidden = false;

    imagenProducto.src = obtenerImagen(productoActual.imagen);
    imagenProducto.alt = productoActual.nombre;

    // Si la fotografía no carga, utilizo la imagen predeterminada.
    imagenProducto.onerror = () => {
        imagenProducto.onerror = null;
        imagenProducto.src = './img/sin-imagen.jpg';
    };

    categoriaProducto.textContent = productoActual.categoria || 'Repostería artesanal';

    nombreProducto.textContent = productoActual.nombre;

    precioProducto.textContent = formatearPrecio(productoActual.precio);

    descripcionProducto.textContent =
        productoActual.descripcion || 'Un antojo preparado con cariño por Krumbl.';

    // Aquí compruebo si el producto tiene unidades disponibles.
    const stock = Number(productoActual.stock) || 0;

    if (stock > 0) {
        stockProducto.textContent = `Disponibles: ${stock}`;
        stockProducto.classList.remove('agotado');
        stockProducto.classList.add('disponible');

        cantidadProducto.max = stock;
        cantidadProducto.disabled = false;
        botonAgregarDetalle.disabled = false;
    } else {
        stockProducto.textContent = 'Producto agotado';
        stockProducto.classList.remove('disponible');
        stockProducto.classList.add('agotado');

        cantidadProducto.max = 1;
        cantidadProducto.disabled = true;
        botonAgregarDetalle.disabled = true;
    }
};

// Valido la cantidad antes de agregar el producto al carrito.
const validarCantidad = () => {
    const cantidad = Number(cantidadProducto.value);
    const stock = Number(productoActual.stock) || 0;

    if (!Number.isInteger(cantidad) || cantidad < 1) {
        mostrarMensaje('Selecciona una cantidad válida.');
        return false;
    }

    if (cantidad > stock) {
        mostrarMensaje('No hay suficientes unidades disponibles.');
        return false;
    }

    return true;
};

// Agrego el producto seleccionado al carrito.
formularioDetalle.addEventListener('submit', (evento) => {
    evento.preventDefault();

    if (esAdministrador) {
        avisoAdminCompra.hidden = false;
        return;
    }

    if (!productoActual) {
        mostrarMensaje('No se pudo encontrar el producto.');
        return;
    }

    if (!validarCantidad()) {
        return;
    }

    const cantidad = Number(cantidadProducto.value);

    try {
        const resultado = CarritoStore.agregar(productoActual, cantidad);
        if (!resultado.ok) {
            mostrarMensaje(resultado.mensaje);
            return;
        }

        mensajeDetalle.textContent = resultado.mensaje;
        mensajeDetalle.hidden = false;

    } catch (error) {
        console.error('Error al agregar al carrito:', error);
        mostrarMensaje('No se pudo agregar el producto al carrito.');
    }
});

// Cargo el producto cuando entro a la página de detalles.
cargarDetalleProducto();
