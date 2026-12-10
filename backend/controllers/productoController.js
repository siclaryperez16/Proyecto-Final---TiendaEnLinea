const Producto = require('../models/Producto');

// Aquí unifico la respuesta de error para que los datos inválidos devuelvan 400 y no 500.
const manejarError = (res, error) => {
    if (error.name === 'ValidationError' || error.name === 'CastError') {
        return res.status(400).json({ mensaje: error.message });
    }

    console.error('Error en productos:', error.message);
    res.status(500).json({ mensaje: 'Error del servidor' });
};

// Aquí obtengo todos los productos y permito filtrarlos por categoría o nombre.
const obtenerProductos = async (req, res) => {
    try {
        const { categoria, buscar } = req.query;

        const filtros = {};

        if (categoria) {
            filtros.categoria = String(categoria);
        }

        if (buscar) {
            // Aquí escapo los caracteres especiales para que el texto buscado no rompa la expresión regular.
            const textoSeguro = String(buscar).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            filtros.nombre = { $regex: textoSeguro, $options: 'i' };
        }

        const productos = await Producto.find(filtros).sort({ fechaCreacion: -1 });

        res.status(200).json(productos);
    } catch (error) {
        manejarError(res, error);
    }
};

// Aquí busco un producto por su ID.
const obtenerProducto = async (req, res) => {
    try {
        const producto = await Producto.findById(req.params.id);

        if (!producto) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' });
        }

        res.status(200).json(producto);
    } catch (error) {
        manejarError(res, error);
    }
};

// Aquí creo un producto nuevo con su fotografía.
const crearProducto = async (req, res) => {
    try {
        const { nombre, descripcion, precio, categoria, stock } = req.body;

        // Aquí guardo la ruta de la fotografía; si no se sube ninguna se usa la imagen por defecto.
        const imagen = req.file ? `uploads/${req.file.filename}` : undefined;

        const producto = await Producto.create({
            nombre,
            descripcion,
            precio,
            categoria,
            stock,
            imagen
        });

        res.status(201).json(producto);
    } catch (error) {
        manejarError(res, error);
    }
};

// Aquí actualizo un producto y vuelvo a validar los datos nuevos.
const actualizarProducto = async (req, res) => {
    try {
        const datos = { ...req.body };

        // Aquí cambio la fotografía solo si se subió una nueva.
        if (req.file) {
            datos.imagen = `uploads/${req.file.filename}`;
        }

        const producto = await Producto.findByIdAndUpdate(req.params.id, datos, {
            new: true,
            runValidators: true
        });

        if (!producto) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' });
        }

        res.status(200).json(producto);
    } catch (error) {
        manejarError(res, error);
    }
};

// Aquí elimino un producto utilizando su ID.
const eliminarProducto = async (req, res) => {
    try {
        const producto = await Producto.findByIdAndDelete(req.params.id);

        if (!producto) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' });
        }

        res.status(200).json({
            mensaje: 'Producto eliminado',
            producto
        });
    } catch (error) {
        manejarError(res, error);
    }
};

// Aquí exporto las funciones para utilizarlas desde las rutas.
module.exports = {
    obtenerProductos,
    obtenerProducto,
    crearProducto,
    actualizarProducto,
    eliminarProducto
};