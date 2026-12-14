import Property from "../models/property.js";

const VARIANTES = { a: '[aáàäâ]', e: '[eéèëê]', i: '[iíìïî]', o: '[oóòöô]', u: '[uúùüû]', n: '[nñ]' };

// Arma una expresión que ignora tildes y trata los símbolos como texto común
const sinTildes = (palabra) =>
  palabra
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    .replace(/[aeioun]/g, (letra) => VARIANTES[letra]);

const filtrarProperties = async (req, res) => {
  try {
    const { filtros, pagina = 1, limite = 21 } = req.body;
    const skip = (pagina - 1) * limite;
    const filtroMongo = { estado: 'activa' }; // Solo las aprobadas por el administrador

    if (filtros && filtros.busqueda && filtros.busqueda.trim() !== '') {
      // Cada palabra tiene que estar en el título o en la ubicación
      const palabras = filtros.busqueda.trim().toLowerCase().split(/\s+/).map(sinTildes);
      filtroMongo.$and = palabras.map((palabra) => ({
        $or: [
          { titulo: { $regex: palabra, $options: 'i' } },
          { ubicacion: { $regex: palabra, $options: 'i' } }
        ]
      }));
    }

    if (filtros && Object.keys(filtros).length > 0) {
      if (filtros.precio && (filtros.precio.min || filtros.precio.max)) {
        filtroMongo.precio = {};
        if (filtros.precio.min) filtroMongo.precio.$gte = Number(filtros.precio.min);
        if (filtros.precio.max) filtroMongo.precio.$lte = Number(filtros.precio.max);
      }
      if (filtros.metrosCuadrados && (filtros.metrosCuadrados.min || filtros.metrosCuadrados.max)) {
        filtroMongo.tamanio = {}; 
        if (filtros.metrosCuadrados.min) filtroMongo.tamanio.$gte = Number(filtros.metrosCuadrados.min);
        if (filtros.metrosCuadrados.max) filtroMongo.tamanio.$lte = Number(filtros.metrosCuadrados.max);
      }
      if (filtros.habitaciones) filtroMongo.habitaciones = Number(filtros.habitaciones);
      if (filtros.ambientes) filtroMongo.ambientes = Number(filtros.ambientes);
    }

    let ordenamiento = { createdAt: -1 };
    if (filtros && filtros.ordenPrecio) {
      ordenamiento = { precio: filtros.ordenPrecio === 'desc' ? -1 : 1 };
    }

    const [properties, total] = await Promise.all([
      Property.find(filtroMongo).sort(ordenamiento).skip(skip).limit(Number(limite)).populate('propietarioId', 'nombre email'),
      Property.countDocuments(filtroMongo)
    ]);

    res.json({ success: true, cantidad: properties.length, total: total, pagina: Number(pagina), limite: Number(limite), totalPaginas: Math.ceil(total / limite), propiedades: properties });

  } catch (error) {
    console.error("Error en búsqueda:", error);
    res.status(500).json({ success: false, msg: "Error al buscar propiedades" });
  }
};

export { filtrarProperties };