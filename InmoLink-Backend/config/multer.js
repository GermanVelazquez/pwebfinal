import multer from 'multer';

// Tipos de imagen permitidos y la extensión con la que se guarda cada uno.
// Se valida el tipo y no el nombre: un JPG puede llegar como .jfif, por ejemplo.
export const EXTENSIONES = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/gif': 'gif',
    'image/webp': 'webp'
};

const subida = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB máximo
    fileFilter: (req, file, cb) => {
        if (EXTENSIONES[file.mimetype]) return cb(null, true);
        cb(new Error('Formato no permitido. Usa una imagen JPG, PNG, GIF o WEBP.'));
    }
}).single('image');

// Recibe el campo "image" y, si el archivo no es válido, responde con el motivo
export const recibirImagen = (req, res, next) => {
    subida(req, res, (error) => {
        if (!error) return next();
        const message = error.code === 'LIMIT_FILE_SIZE'
            ? 'La imagen supera los 5 MB.'
            : error.message;
        res.status(400).json({ message });
    });
};
