const multer = require('multer');
const path = require('path');

const fs = require('fs');

// Aquí me aseguro de que la carpeta de fotografías exista antes de guardar archivos.
const carpetaUploads = path.join(__dirname, '../uploads');
fs.mkdirSync(carpetaUploads, { recursive: true });

// Aquí configuro dónde se guardarán las fotografías.
const almacenamiento = multer.diskStorage({
    destination: (_req, _file, cb) => {
        cb(null, carpetaUploads);
    },

    // Aquí genero un nombre único para cada fotografía.
    filename: (_req, file, cb) => {
        const extension = path.extname(file.originalname).toLowerCase();
        const nombreArchivo = `producto-${Date.now()}-${Math.round(Math.random() * 1E9)}${extension}`;

        cb(null, nombreArchivo);
    }
});

// Aquí compruebo que el archivo sea una imagen permitida.
const filtroImagenes = (_req, file, cb) => {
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

// Aquí recibo la fotografía del campo "imagen" y respondo con un error 400 si no es válida.
const subirImagen = (req, res, next) => {
    upload.single('imagen')(req, res, (error) => {
        if (error) {
            const mensaje = error.code === 'LIMIT_FILE_SIZE'
                ? 'La imagen no puede pesar más de 5 MB'
                : error.message;

            return res.status(400).json({ mensaje });
        }

        next();
    });
};

module.exports = subirImagen;
