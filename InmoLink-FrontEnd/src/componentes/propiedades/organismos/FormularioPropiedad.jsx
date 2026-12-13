import React, { useState } from 'react';
import Boton from '../../compartidos/Boton';
import { subirFotoPropiedad } from '../../../servicios/imagen.service';
import DatosPrincipales from '../moleculas/DatosPrincipales';
import SelectorServicios from '../moleculas/SelectorServicios';
import GaleriaFotos from '../moleculas/GaleriaFotos';
import Mapa from '../moleculas/Mapa';
import { tieneCoordenadas } from '../coordenadas';

const FormularioPropiedad = ({ onSubmit, loading }) => {
  const [formData, setFormData] = useState({
    titulo: '',
    descripcion: '',
    ubicacion: '',
    coordenadas: { lat: 0, lng: 0 },
    precio: '',
    tamanio: 1,
    habitaciones: 1,
    ambientes: 1,
    servicios: {
      basicos: { wifi: false, agua_caliente: false, aire_acondicionado: false, calefaccion: false, articulos_higiene: false },
      cocina: { cocina: false, microondas: false, heladera: false, horno: false, cafetera: false, utensilios_basicos: false },
      seguridad: { botiquin: false, detector_humo: false, detector_monoxido: false, extintor: false, caja_fuerte: false },
      estacionamiento: { estacionamiento_gratis: false, estacionamiento_paga: false, estacionamiento_cubierto: false },
      entretenimiento: { televisor: false, streaming: false, parlantes: false, juegos_mesa: false },
      accesibilidad: { rampa_acceso: false, ascensor: false, pasillos_anchos: false, banio_adaptado: false }
    },
    fotos: []
  });

  // Estado para saber si se está subiendo una foto
  const [uploading, setUploading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleServiceChange = (categoria, servicio) => {
    setFormData((prev) => ({
      ...prev,
      servicios: {
        ...prev.servicios,
        [categoria]: {
          ...prev.servicios[categoria],
          [servicio]: !prev.servicios[categoria][servicio]
        }
      }
    }));
  };

  // Para subir fotos
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    try {
      const url = await subirFotoPropiedad(file);

      setFormData((prev) => ({
        ...prev,
        fotos: [...prev.fotos, url]
      }));

    } catch (error) {
      console.error('Error subiendo imagen:', error.message);
      alert(error.message);
    } finally {
      setUploading(false);
      e.target.value = ''; // Permite volver a elegir la misma foto
    }
  };

  const handleRemoveFoto = (index) => {
    setFormData((prev) => ({
      ...prev,
      fotos: prev.fotos.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!tieneCoordenadas(formData.coordenadas)) {
      alert('Marca en el mapa dónde está la propiedad antes de publicarla.');
      return;
    }
    onSubmit(formData);
  };

  const handleLocationChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      coordenadas: { lat: e.latlng.lat, lng: e.latlng.lng }
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">

      <DatosPrincipales
        formData={formData}
        handleChange={handleChange}
      />

      <hr className="border-gray-200" />

      <SelectorServicios
        servicios={formData.servicios}
        handleServiceChange={handleServiceChange}
      />

      <hr className="border-gray-200" />

      <Mapa
        coordenadas={formData.coordenadas}
        handleLocationChange={handleLocationChange}
      />

      <GaleriaFotos
        fotos={formData.fotos}
        onUpload={handleFileUpload}
        onRemove={handleRemoveFoto}
        uploading={uploading}
      />

      <div className="flex justify-end pt-6">
        <div className="w-full md:w-1/3">
          <Boton type="submit" disabled={loading || uploading}>
            {loading ? 'Guardando...' : 'Publicar Propiedad'}
          </Boton>
        </div>
      </div>
    </form>
  );
};

export default FormularioPropiedad; 