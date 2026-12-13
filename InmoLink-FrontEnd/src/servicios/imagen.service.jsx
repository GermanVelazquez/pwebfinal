const LADO_MAXIMO = 1920;
const TIPOS_ADMITIDOS = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
// Vercel rechaza pedidos de más de 4,5 MB, así que las fotos pesadas se achican antes de enviarlas
const PESO_SIN_REDUCIR = 1.5 * 1024 * 1024;
const PESO_MAXIMO = 4 * 1024 * 1024;

// Achica las fotos pesadas y pasa a JPG las de otros formatos (AVIF, BMP...)
const prepararImagen = async (file) => {
  const admitida = TIPOS_ADMITIDOS.includes(file.type);
  if (admitida && file.size <= PESO_SIN_REDUCIR) return file;

  try {
    const imagen = await createImageBitmap(file);
    const escala = Math.min(1, LADO_MAXIMO / Math.max(imagen.width, imagen.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(imagen.width * escala);
    canvas.height = Math.round(imagen.height * escala);

    const contexto = canvas.getContext('2d');
    contexto.fillStyle = '#fff'; // JPEG no admite transparencia
    contexto.fillRect(0, 0, canvas.width, canvas.height);
    contexto.drawImage(imagen, 0, 0, canvas.width, canvas.height);

    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85));
    if (!blob || (admitida && blob.size >= file.size)) return file;
    return new File([blob], 'foto.jpg', { type: 'image/jpeg' });
  } catch {
    return file; // El navegador no puede abrir este formato: se envía la original
  }
};

const subirImagen = async (ruta, file) => {
  const imagen = await prepararImagen(file);
  if (imagen.size > PESO_MAXIMO) {
    throw new Error('La imagen es demasiado pesada. Prueba con una de menos de 4 MB.');
  }

  const formData = new FormData();
  formData.append('image', imagen);

  const response = await fetch(ruta, {
    method: 'POST',
    credentials: 'include',
    body: formData
  });
  const data = await response.json().catch(() => ({}));

  if (!response.ok) throw new Error(data.message || 'Error al subir la imagen');
  return data.url;
};

export const subirFotoPerfil = (file) => subirImagen('/api/upload-profile-image', file);
export const subirFotoPropiedad = (file) => subirImagen('/api/upload-property-image', file);
