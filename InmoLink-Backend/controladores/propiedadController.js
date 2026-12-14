import Property from "../models/property.js";
import User from "../models/user.js";

// Controller para `properties` (propiedades)

const listProperties = async (req, res) => {
  try {
    const filtro = { estado: "activa" };

    if (req.query.propietario) filtro.propietarioId = req.query.propietario;

    const properties = await Property.find(filtro);
    res.json(properties);

  } catch (error) {
    console.error("Error GET /properties:", error);
    res.status(500).json({ msg: "Error al obtener propiedades" });
  }
};

const listMine = async (req, res) => {
  try {
    const properties = await Property.find({ propietarioId: req.user });
    res.json(properties);

  } catch (error) {
    console.error("Error GET /properties/mine:", error);
    res.status(500).json({ msg: "Error al obtener tus propiedades" });
  }
};

const listByUser = async (req, res) => {
  try {
    const properties = await Property.find({ propietarioId: req.params.userId, estado: "activa" });
    res.json(properties);

  } catch (error) {
    console.error("Error GET /users/:userId/properties:", error);
    res.status(500).json({ msg: "Error al obtener propiedades del usuario" });
  }
};

// Una publicación sin aprobar solo la ven su dueño y el administrador
const puedeVerla = async (property, userId) => {
  if (property.estado === "activa") return true;
  if (!userId) return false;
  if (property.propietarioId.toString() === userId) return true;
  const usuario = await User.findById(userId);
  return usuario?.rol === "admin";
};

const getProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);

    if (!property || !(await puedeVerla(property, req.user)))
      return res.status(404).json({ msg: "Propiedad no encontrada" });

    res.json(property);

  } catch (error) {
    console.error("Error GET /properties/:id:", error);
    res.status(500).json({ msg: "Error al obtener la propiedad" });
  }
};

const sinUbicacion = (ubicacion) => typeof ubicacion !== 'string' || !ubicacion.trim();
const sinCoordenadas = (coordenadas) => !coordenadas?.lat || !coordenadas?.lng;

const createProperty = async (req, res) => {
  try {
    if (sinUbicacion(req.body.ubicacion) || sinCoordenadas(req.body.coordenadas))
      return res.status(400).json({ msg: "La propiedad necesita una dirección y un punto en el mapa" });

    const nuevaPropiedad = new Property({
      ...req.body,
      propietarioId: req.user,
      estado: "pendiente", // La aprueba el administrador
    });

    const guardada = await nuevaPropiedad.save();
    res.status(201).json(guardada);

  } catch (error) {
    console.error("Error POST /properties:", error);
    res.status(500).json({ msg: "Error al crear la propiedad" });
  }
};

const updateProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);

    if (!property)
      return res.status(404).json({ msg: "Propiedad no encontrada" });

    if (property.propietarioId.toString() !== req.user)
      return res.status(403).json({ msg: "No tienes permiso para editar esta propiedad" });

    const { ubicacion, coordenadas } = req.body;
    if ((ubicacion !== undefined && sinUbicacion(ubicacion)) || (coordenadas !== undefined && sinCoordenadas(coordenadas)))
      return res.status(400).json({ msg: "La propiedad necesita una dirección y un punto en el mapa" });

    const { _id, __v, propietarioId, estado, ...cambios } = req.body;
    // Lo editado vuelve a revisión: si no, se podría cambiar todo después de la aprobación
    property.set({ ...cambios, estado: "pendiente" });
    property.markModified("estado"); // Se guarda aunque la hayan aprobado mientras tanto

    res.json(await property.save());

  } catch (error) {
    console.error("Error PUT /properties/:id:", error);
    res.status(500).json({ msg: "Error al actualizar la propiedad" });
  }
};

const deleteProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);

    if (!property)
      return res.status(404).json({ msg: "Propiedad no encontrada" });

    if (property.propietarioId.toString() !== req.user)
      return res.status(403).json({ msg: "No tienes permiso para eliminar esta propiedad" });

    await Property.findByIdAndDelete(req.params.id);

    res.json({ msg: "Propiedad eliminada correctamente" });

  } catch (error) {
    console.error("Error DELETE /properties/:id:", error);
    res.status(500).json({ msg: "Error al eliminar la propiedad" });
  }
};

export {
  listProperties,
  listMine,
  listByUser,
  getProperty,
  createProperty,
  updateProperty,
  deleteProperty,
};
