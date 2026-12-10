const multer = require('multer');
const path = require('path');

// Aquí configuro dónde se guardarán las fotografías.
const almacenamiento = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, '../uploads'));
    },

    // Aquí genero un nombre único para cada fotografía.
    filename: (req, file, cb) => {
        const extension = path.extname(file.originalname).toLowerCase();
        const nombreArchivo = `producto-${Date.now()}-${Math.round(Math.random() * 1E9)}${extension}`;

        cb(null, nombreArchivo);
    }
});

// Aquí compruebo que el archivo sea una imagen permitida.
const filtroImagenes = (req, file, cb) => {
    const extensionesPermitidas = ['.jpg', '.jpeg', '.png', '.webp'];
    const extension = path.extname(file.originalname).toLowerCase();

    const tiposPermitidos = [
        'image/jpeg',
        'image/png',
        'image/webp'
    ];

    if (
        extensionesPermitidas.includes(extension) &&
        tiposPermitidos.includes(file.mimetype)
    ) {
        cb(null, true);
    } else {
        cb(new Error('Solo se permiten imágenes JPG, JPEG, PNG y WEBP'));
    }
};

// Aquí establezco las opciones para subir las fotografías.
const upload = multer({
    storage: almacenamiento,
    fileFilter: filtroImagenes,
    limits: {
        fileSize: 5 * 1024 * 1024
    }
});

module.exports = upload;
