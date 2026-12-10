
// Guardo los productos que se van a mostrar en el catálogo.
let productos = [];

// Mantengo la categoría que está seleccionada.
let categoriaActual = 'Todos';

// Obtengo los elementos del HTML que voy a utilizar.
const listaProductos = document.getElementById('lista-productos');
const formularioBusqueda = document.getElementById('form-busqueda');
const campoBusqueda = document.getElementById('buscar-producto');
const filtrosCategorias = document.getElementById('filtros-categorias');
const mensajeSinResultados = document.getElementById('mensaje-sin-resultados');

// Convierto los precios al formato de pesos dominicanos.
const formatearPrecio = (precio) => {
    return Number(precio).toLocaleString('es-DO', {
        style: 'currency',
        currency: 'DOP',
        minimumFractionDigits: 2
    });
};

// Preparo la dirección de la imagen para poder mostrarla en el catálogo.
const obtenerImagen = (imagen) => {
    if (!imagen) {
        return './img/sin-imagen.jpg';
    }

    // Si la imagen ya tiene una dirección completa, la utilizo directamente.
    if (imagen.startsWith('http://') || imagen.startsWith('https://')) {
        return imagen;
    }

    return `${API_URL}/${imagen.replace(/^\/+/, '')}`;
};

// Evito que los datos de los productos se interpreten como código HTML.
const escaparHTML = (texto) => {
    return String(texto ?? '').replace(/[&<>"']/g, (caracter) => {
        const caracteres = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        };

        return caracteres[caracter];
    });
};

// Muestro las tarjetas con la información de cada producto.
const mostrarProductos = (lista) => {
    listaProductos.innerHTML = '';

    if (!lista.length) {
        mensajeSinResultados.textContent = 'No encontramos productos con esa búsqueda. Intenta con otra opción.';
        mensajeSinResultados.hidden = false;
        return;
    }

    mensajeSinResultados.hidden = true;

    lista.forEach((producto) => {
        const tarjeta = document.createElement('article');

        tarjeta.classList.add('tarjeta-producto');

        tarjeta.innerHTML = `
            <img
                src="${escaparHTML(obtenerImagen(producto.imagen))}"
                alt="${escaparHTML(producto.nombre)}"
                loading="lazy"
            >

            <div class="contenido-producto">

                <span class="etiqueta">
                    ${escaparHTML(producto.categoria)}
                </span>

                <h3>${escaparHTML(producto.nombre)}</h3>

                <p>${escaparHTML(producto.descripcion)}</p>

                <p class="precio">
                    ${formatearPrecio(producto.precio)}
                </p>

                <a
                    href="./producto.html?id=${encodeURIComponent(producto._id)}"
                    class="boton-principal"
                >
                    Ver producto
                </a>

            </div>
        `;

        // Si la fotografía no carga, muestro la imagen predeterminada.
        const imagenTarjeta = tarjeta.querySelector('img');

        imagenTarjeta.addEventListener('error', () => {
            imagenTarjeta.src = './img/sin-imagen.jpg';
        }, { once: true });

        listaProductos.appendChild(tarjeta);
    });
};

// Cargo los productos teniendo en cuenta la búsqueda y la categoría seleccionada.
const cargarProductos = async () => {
    try {
        mensajeSinResultados.hidden = false;
        mensajeSinResultados.textContent = 'Cargando productos...';

        const parametros = new URLSearchParams();

        const busqueda = campoBusqueda.value.trim();

        if (busqueda) {
            parametros.append('buscar', busqueda);
        }

        if (categoriaActual !== 'Todos') {
            parametros.append('categoria', categoriaActual);
        }

        const consulta = parametros.toString();

        const ruta = consulta
            ? `/productos?${consulta}`
            : '/productos';

        // Consulto el backend para obtener los productos.
        productos = await apiFetch(ruta);

        if (!Array.isArray(productos)) {
            throw new Error('No se pudieron obtener los productos');
        }

        mostrarProductos(productos);

    } catch (error) {
        console.error('Error al cargar el catálogo:', error.message);

        listaProductos.innerHTML = '';

        mensajeSinResultados.textContent =
            'No pudimos cargar los productos. Comprueba tu conexión e intenta nuevamente.';

        mensajeSinResultados.hidden = false;
    }
};

// Ejecuto la búsqueda cuando se envía el formulario.
formularioBusqueda.addEventListener('submit', (evento) => {
    evento.preventDefault();

    cargarProductos();
});

// Cambio la categoría cuando se selecciona uno de los filtros.
filtrosCategorias.addEventListener('click', (evento) => {
    const boton = evento.target.closest('.filtro');

    if (!boton) {
        return;
    }

    categoriaActual = boton.dataset.categoria;

    // Actualizo el estilo para identificar el filtro seleccionado.
    filtrosCategorias.querySelectorAll('.filtro').forEach((filtro) => {
        filtro.classList.remove('activo');
    });

    boton.classList.add('activo');

    cargarProductos();
});

// Cargo los productos al entrar a la página.
cargarProductos();
