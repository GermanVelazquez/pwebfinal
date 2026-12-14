import { BrowserRouter, Routes, Route } from "react-router-dom";
import 'leaflet/dist/leaflet.css';
import TemplateLogin from "./componentes/login/plantillas/TemplateLogin.jsx";
import TemplateRegister from "./componentes/login/plantillas/TemplateRegister.jsx";
import RutaProtegida from "./rutas/RutaProtegida.jsx";
import YaLogeado from "./rutas/YaLogeado.jsx";
import GoogleCallback from "./pages/GoogleCallback.jsx";
import NoFoundPage from "./pages/NoFoundPage.jsx";
import HomeInmoLink from './pages/HomeInmoLink.jsx'
import PerfilUsuario from './pages/PerfilUsuario.jsx'
import EditarUsuario from './pages/EditarUsuario.jsx'
import Reserva from './pages/Reserva.jsx'
import Alquilo from './pages/Alquilo.jsx'
import Contacto from './pages/Contacto.jsx'
import Anuncio from './pages/Anuncio.jsx'
import EditarPublicacion from './pages/EditarPublicacion.jsx'
import CrearPublicacion from './pages/CrearPublicacion.jsx';
import MisCasas from './pages/misCasas.jsx';
import PanelAdmin from './pages/PanelAdmin.jsx';
import Solicitudes from './pages/Solicitudes.jsx';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<YaLogeado><TemplateLogin /></YaLogeado>} />
        <Route path="/register" element={<YaLogeado><TemplateRegister /></YaLogeado>} />
        <Route path="/google/callback" element={<GoogleCallback />} />
        <Route path="*" element={<NoFoundPage />} />
        
        <Route path="/" element={
          <RutaProtegida>
            <HomeInmoLink />
          </RutaProtegida>
        } />

        {/* Rutas de perfil */}
        <Route path="/perfil" element={<RutaProtegida><PerfilUsuario /></RutaProtegida>} />
        <Route path="/perfil/editar" element={<RutaProtegida><EditarUsuario /></RutaProtegida>} />
        <Route path="/perfil/reserva" element={<RutaProtegida><Reserva /></RutaProtegida>} />
        
        {/* --- CORRECCIÓN IMPORTANTE AQUÍ --- */}
        {/* Cambiamos 'alquilo' por 'alquiler' para que coincida con la URL que genera el Home */}
        <Route path="/perfil/alquiler/:id" element={
          <RutaProtegida>
            <Alquilo />
          </RutaProtegida>
        } />
        
        {/* Mantenemos las demás rutas por compatibilidad */}
        <Route path="/perfil/alquilo" element={<RutaProtegida><Alquilo /></RutaProtegida>} />
        <Route path="/reserva" element={<RutaProtegida><Reserva /></RutaProtegida>} />
        <Route path="/alquilo" element={<RutaProtegida><Alquilo /></RutaProtegida>} />

        <Route path="/publicar" element={<RutaProtegida><CrearPublicacion /></RutaProtegida>} />
        <Route path="/anuncio" element={<RutaProtegida><Anuncio /></RutaProtegida>} />
        <Route path="/anuncio/crear" element={<RutaProtegida><CrearPublicacion /></RutaProtegida>} />
        <Route path="/anuncio/editar-publicacion" element={<RutaProtegida><EditarPublicacion /></RutaProtegida>} />
        <Route path="/perfil/mis-casas" element={<RutaProtegida><MisCasas /></RutaProtegida>} />

        <Route path="/perfil/solicitudes" element={<RutaProtegida><Solicitudes /></RutaProtegida>} />
        <Route path="/admin" element={<RutaProtegida><PanelAdmin /></RutaProtegida>} />

        <Route path="/contacto" element={<RutaProtegida><Contacto /></RutaProtegida>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;