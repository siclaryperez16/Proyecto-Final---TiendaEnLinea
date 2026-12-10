
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const carpetaUploads = path.join(__dirname, '../uploads');

if (!fs.existsSync(carpetaUploads)) {
    fs.mkdirSync(carpetaUploads, { recursive: true });
}

// configuramos donde y con que nombre se guardaran las imagenes
const almacenamiento = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, carpetaUploads);
    },

    filename: (req, file, cb) => {
        const nombreUnico = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const extension = path.extname(file.originalname).toLowerCase();

        cb(null, nombreUnico + extension);
    }
});

// comprobamos que solamente se puedan subir imagenes
const filtroImagenes = (req, file, cb) => {
    const tiposPermitidos = ['image/jpeg', 'image/png', 'image/webp'];

    if (tiposPermitidos.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Solo se permiten imagenes JPG, PNG o WEBP'));
    }
};

// configuramos multer con el almacenamiento y el filtro
const upload = multer({
    storage: almacenamiento,
    fileFilter: filtroImagenes,
    limits: {
        fileSize: 5 * 1024 * 1024
    }
});
module.exports = upload;
