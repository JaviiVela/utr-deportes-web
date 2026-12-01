# UTR | Deportes — Sistema de Préstamo de Material Deportivo (Web)

Aplicación web desarrollada para la gestión integral, control de inventario y préstamo de equipamiento deportivo en el campus de la **Universidad Tecnológica El Retoño (UTR)**.

El sistema digitaliza el flujo de solicitud y devolución de artículos mediante autenticación basada en **JWT** y un esquema estricto de **Control de Acceso Basado en Roles (RBAC)** que separa las operaciones de los estudiantes de las facultades administrativas de Coordinación Deportiva.

---

## Características Principales y Segregación de Roles (RBAC)

La plataforma aplica separación estricta de privilegios desde el enrutamiento y la interfaz:

### Perfil Estudiante (`USER`)

- **Catálogo en Tiempo Real:** Consulta de artículos deportivos con disponibilidad actualizada, estado físico (`NUEVO`, `BUENO`, `DESGASTADO`), filtros por disciplina y búsqueda por código o nombre.
- **Solicitud de Préstamos:** Registro digital de solicitudes indicando cantidad y cancha o actividad a realizar, generando un folio de seguimiento inmediato.
- **Historial Personal:** Seguimiento de préstamos activos e historial de entregas anteriores (`Mis préstamos`).

### Perfil Coordinación Deportiva (`ADMIN`)

- **Gestión de Inventario (CRUD):** Alta de nuevos materiales deportivos y edición de existencias o condición física de artículos registrados.
- **Recepción y Devolución de Material:** Validación de entregas de préstamos activos, registrando la condición de retorno (`BUENO` o `DAÑADO`) y observaciones técnicas que actualizan automáticamente el stock disponible.
- **Administración de Usuarios:** Búsqueda por nombre o matrícula, asignación de roles (`USER` / `ADMIN`) y baja de cuentas con protección contra auto-eliminación.

### Seguridad y Manejo de Sesión

- **Protección de Rutas:** Bloqueo bidireccional mediante `ProtectedRoute` con vista personalizada **`403 Acceso Restringido`** ante intentos de acceso no autorizados por URL.
- **Interceptores HTTP:** Gestión centralizada con Axios que inyecta credenciales institucionales y redirige automáticamente al inicio de sesión ante respuestas **`401 Unauthorized`** (sesión expirada o token inválido).

---

## Stack Tecnológico

- **Frontend:** React + Vite
- **Enrutamiento:** React Router DOM (configurado como SPA con reescritura para Vercel)
- **Cliente HTTP:** Axios (con interceptores de petición y respuesta)
- **Estilos e Identidad Visual:** CSS modular con paleta institucional UTR (`#0F294A` Navy / `#781218` Carmesí) e iconografía SVG personalizada por disciplina.
- **Control de Versiones:** GitFlow (`main`, `develop`, `feature/*`, `fix/*`)

---

## Estructura del Proyecto

```text
utr-deportes-web/
├── public/
├── src/
│   ├── components/       # Navbar, ProtectedRoute y SportItemIcon (SVG dinámicos)
│   ├── context/          # AuthContext (persistencia de sesión y validación de rol)
│   ├── pages/            # Login, Register, Inventory, MyLoans y AdminPanel
│   ├── services/         # Configuración de instancia Axios e interceptores
│   ├── App.jsx           # Definición de rutas públicas y protegidas por rol
│   └── main.jsx          # Punto de entrada de la aplicación
├── .env.example          # Plantilla de variables de entorno requeridas
├── vercel.json           # Reglas de reescritura SPA para despliegue en Vercel
└── package.json
```

## Instalación y Ejecución Local

**Clonar el repositorio:**

git clone [https://github.com/TU-USUARIO/utr-deportes-web.git](https://github.com/TU-USUARIO/utr-deportes-web.git)
cd utr-deportes-web

**Instalar dependencias:**

npm install

## Configurar variables de entorno:

**Crea un archivo .env en la raíz del proyecto con las siguientes claves:**

Fragmento de código
VITE_API_URL=[https://url-de-tu-api.onrender.com](https://url-de-tu-api.onrender.com)
VITE_API_APP_TOKEN=tu_token_institucional_asignado

## Iniciar el servidor de desarrollo:

npm run dev
La aplicación estará disponible en http://localhost:5173.

## Despliegue en Producción

El proyecto incluye el archivo vercel.json para garantizar la correcta navegación de rutas SPA al recargar el navegador en producción. Al importar el repositorio en Vercel, configura en Environment Variables las claves VITE_API_URL y VITE_API_APP_TOKEN antes de ejecutar el despliegue.

---
