# InmoLink — Guion de presentación (4 personas)

**Idea clave para dividir:** cada persona explica UNA funcionalidad completa, de punta a punta:
**pantalla (React) → servicio/fetch → ruta (Express) → middleware → controlador → modelo (MongoDB)**.
Así nadie depende del otro y todos repiten el mismo "camino", que es fácil de seguir para el público.

```
[ Frontend React + Vite ]  --fetch (cookie con JWT)-->  [ Backend Express :4000 ]  -->  [ MongoDB (Mongoose) ]
        localhost:5173                                         |
                                                               +--> [ Supabase Storage ] (imágenes)
```

---

## Persona 1 — Visión general + Login / Registro (≈ 5 min)

**Qué es InmoLink:** plataforma para publicar propiedades en alquiler, buscarlas y reservarlas.

**Arquitectura (mostrar `app.js` del backend):**
- Express + `cors` (permite al front en :5173), `cookie-parser`, `morgan` (logs), `express-session` + `passport` (Google).
- Conecta a MongoDB con `config/config.js`.
- Monta 5 grupos de rutas: `/api` (usuario), `/auth` (Google), `/properties`, `/filtros`, `/reservation`.

**Tecnologías:** React 19, React Router, Tailwind, Leaflet (mapas) | Node, Express, Mongoose, JWT, bcrypt, Zod, Multer, Supabase.

**Flujo de registro/login (el camino completo):**
1. Front: `componentes/login/organismos/LoginForm.jsx` / `RegisterForm.jsx` → `POST /api/login` o `/api/register`.
2. Back: `rutas/authenticacion.js` → `validarSchema(...)` (`middlewares/validatorMiddleware.js` + `schemas/auth.schemas.js`, Zod valida email y contraseña ≥ 6).
3. Controlador: `controladores/registro.js` (hashea con **bcrypt**) / `controladores/login.js` (compara con `bcrypt.compare`).
4. Se genera un **JWT** y se guarda en una **cookie httpOnly** (`servicios/servicioAuth.js`).
5. **Google:** `controladores/google.js` + `rutas/usuario.js` (Passport) → vuelve a `GoogleCallback.jsx`.

**Cómo se protegen las pantallas:** `RutaProtegida.jsx` llama a `GET /api/checkOut`; si no hay token válido → redirige a `/login`.
En el back, `middlewares/authMiddleware.js` (`authRequired`) verifica el JWT y deja el id en `req.user`.

> Frase de cierre: "Todo lo que sigue usa este token: por eso el backend sabe quién es el usuario."

---

## Persona 2 — Perfil de usuario (≈ 4 min)

**Pantallas:** `pages/PerfilUsuario.jsx`, `pages/EditarUsuario.jsx`.
**Servicio front:** `servicios/auth.service.jsx` (`getUserProfile`, `deleteCuenta`, `logoutCuenta`).

**Endpoints (todos con `authRequired`) en `rutas/authenticacion.js`:**
| Acción | Endpoint | Controlador |
|---|---|---|
| Ver perfil | `GET /api/perfil` | `perfil.controller.js → getPerfil` |
| Editar | `PUT /api/perfil` | `updatePerfil` (si cambia contraseña, la re-hashea) |
| Eliminar cuenta | `DELETE /api/perfil` | `deleteCuenta` (pide contraseña, borra foto en Supabase) |
| Subir foto | `POST /api/upload-profile-image` | `upload.controller.js` |
| Cerrar sesión | `POST /api/logout` | `logout.js` (borra la cookie) |

**Subida de foto (punto fuerte para explicar):**
`config/multer.js` recibe la imagen en memoria (solo jpg/png/gif/webp, máx 5 MB) → se sube a **Supabase Storage** → se guarda la URL pública en el usuario.

**Modelo:** `models/user.js` (email único, rol usuario/admin, password opcional si entra con Google, foto, teléfono, etc.).

---

## Persona 3 — Publicar y administrar propiedades (≈ 5 min)

**Pantallas:** `CrearPublicacion.jsx`, `EditarPublicacion.jsx`, `misCasas.jsx`.

**Atomic Design en el front (`componentes/propiedades/`):**
- **Átomos:** `Checkbox`, `Label`, `TextArea`, `PhotoCard`, `UploadBox`…
- **Moléculas:** `DatosPrincipales`, `GaleriaFotos`, `SelectorServicios`, `Mapa` (Leaflet para marcar coordenadas).
- **Organismo:** `FormularioPropiedad.jsx` (junta todo; sube las fotos directo a Supabase).

**Backend (`rutas/propiedades.js` → `propiedadController.js`):**
| Acción | Endpoint |
|---|---|
| Listar todas | `GET /properties` |
| Mis propiedades | `GET /properties/mine` (auth) |
| Ver una | `GET /properties/:id` |
| Crear / Editar / Borrar | `POST` / `PUT /:id` / `DELETE /:id` (auth, solo el dueño) |

**Modelo `models/property.js`:** título, descripción, precio, habitaciones, ubicación + coordenadas, fotos (URLs), estado (`pendiente/activa/pausada/rechazada`) y **servicios agrupados** (básicos, cocina, seguridad, estacionamiento, entretenimiento, accesibilidad).

---

## Persona 4 — Búsqueda y reservas + cierre (≈ 5 min)

**Búsqueda (Home):** `pages/HomeInmoLink.jsx` → `POST /filtros/properties/filtrar` → `controladores/filtros.js`
arma un filtro de Mongo, ordena y **pagina** (`skip` + `limit`).

**Reservar:** `pages/Alquilo.jsx` → `servicios/reservation.service.jsx` → `POST /reservation`.
Back (`rutas/reservation.routes.js`): `authRequired` → **`verificarFechas`** → `createReservation`.

**Punto fuerte para explicar — `middlewares/reservationMiddleware.js`:**
busca una reserva *pendiente o activa* de esa propiedad cuyas fechas se **solapen**
(`inicio existente < fin nuevo` y `fin existente > inicio nuevo`). Si existe → 400 "ya está reservada".

**Ver reservas:** `pages/Reserva.jsx` → `getMyReservations()` (`servicios/reservation.service.jsx`) → `GET /reservation` (reservas como inquilino).
El backend también tiene `GET /reservation/host` (reservas como dueño), pero ninguna pantalla lo usa todavía.
**Modelo `models/reservation.js`:** propietario, inquilino, propiedad, fechas, precio total, estado.

**Cierre (2–3 frases):** resumen del camino front→back→DB, qué aprendieron y mejoras futuras
(ej.: mover `http://localhost:4000` a una variable de entorno, agregar tests).

---

## Tips para que salga bien
- Todos usan el **mismo orden**: pantalla → fetch → ruta → middleware → controlador → modelo.
- Mostrar **un solo archivo por paso**, no todo el código.
- Hacer una demo en vivo corta por persona (login, editar perfil, publicar, reservar).
