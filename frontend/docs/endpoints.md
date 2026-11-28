# Documentación de Rutas y API (Frontend)

## Rutas del Navegador (React Router)
Configuradas en `src/app/router/AppRoutes.tsx`:
- `/` y `*`: Redirección canónica hacia `/home`.
- `/login`: Página de inicio de sesión pública.
- `/registro`: Página de creación de cuenta pública.
- `/home`: Catálogo principal de productos (búsqueda, filtros, modo compacto y clásico, y panel lateral "Mi lista").
- `/mis-listas`: Layout unificado de gestión de listas (`ListsLayout`, protegida con `ProtectedRoute`).
  - `/mis-listas`: Listado de todas las listas del usuario (`MyListsPage`).
  - `/mis-listas/:id`: Detalle de una lista específica, gestión de ítems y botón de optimización (`ListDetailPage`).
  - `/mis-listas/:id/optimizacion`: Hoja de ruta interactiva del circuito de compra optimizado multitienda (`OptimizationResultsPage`).
- `/admin`: Panel principal de administración (protegida con `AdminRoute`, rol `ROLE_ADMIN`).
- `/admin/usuarios`: Gestión de usuarios y roles del sistema (protegida).
- `/admin/catalogo`: Monitoreo y control del catálogo de productos y scrapers (protegida).

*(Nota: el archivo `src/features/products/pages/ComparativosPage.tsx` se conserva en el árbol como componente heredado, aunque `/comparativos` no está expuesto en `AppRoutes.tsx`).*

## Consumo de API (Axios)
La configuración base desacoplada se encuentra en `src/shared/api/axios.ts` (con re-export compatible en `src/api/axios.ts`).
Cuenta con inyección dinámica de token y logout mediante `setApiAuthHandlers` para desacoplar Axios del store de Zustand y prevenir dependencias circulares.

### URL Base
`http://localhost:8080/api/v1` (configurada directamente en `src/shared/api/axios.ts`).

### Cabeceras (Headers)
- `Content-Type: application/json`
- `Authorization: Bearer <token>` (se añade automáticamente a través de interceptores si existe un token en la sesión).

### Organización Modular de Endpoints por Feature

#### Autenticación y Usuarios (`src/features/auth/api/authApi.ts`)
- `POST /auth/login`: Autenticación con email y contraseña, devuelve JWT y datos del usuario.
- `POST /usuarios`: Registro de nuevo usuario en el sistema.

#### Productos, Categorías y Supermercados (`src/features/products/api/`)
- `GET /productos/busqueda`: Búsqueda paginada y filtrada (`q`, `supermercadoId`, `marca`, `categoriaId`, `sort`, `page`, `size`).
- `GET /productos/busqueda/marcas`: Lista de marcas disponibles para los filtros activos.
- `GET /categorias`: Listado maestro de categorías (`src/features/products/api/categoriaApi.ts`).
- `GET /precios/comparativo/todos`: Obtención de productos con precios consolidados para el módulo comparativo.
- `GET /supermercados`: Listado de todos los supermercados habilitados en la plataforma.

#### Listas de Compra y Optimización (`src/features/lists/api/listaApi.ts`)
- `GET /listas`: Listas del usuario autenticado.
- `POST /listas`: Creación de nueva lista.
- `GET /listas/{id}`: Detalle de una lista y sus ítems.
- `PUT /listas/{id}`: Actualización de nombre y estado favorito.
- `DELETE /listas/{id}`: Eliminación de una lista.
- `PATCH /listas/{id}/favorita`: Alternar estado de lista favorita.
- `POST /listas/{id}/items`: Añadir producto a una lista.
- `PUT /listas/{id}/items/{itemId}`: Actualizar cantidad de un ítem.
- `DELETE /listas/{id}/items/{itemId}`: Eliminar un ítem de la lista.
- `GET /listas/{id}/circuito-optimo`: Cálculo del circuito óptimo de compra multitienda.

#### Sucursales Geolocalizadas (`src/features/lists/api/sucursalApi.ts`)
- `GET /sucursales`: Catálogo público de sucursales físicas con coordenadas (`latitud`, `longitud`, `direccion`, `ciudad`) para el cálculo de cercanía y trazado del recorrido en el mapa interactivo. Soporta filtro opcional `?supermercadoId={id}`.

#### Administración (`src/features/admin/api/adminApi.ts`)
- `GET /usuarios`: Listado de usuarios.
- `GET /usuarios/roles`: Listado de roles disponibles.
- `POST /usuarios`: Creación de cuenta desde el panel.
- `POST /usuarios/asignar/roles`: Asignación de rol a una cuenta.
- `PATCH /usuarios/{id}/estado`: Habilitación o inhabilitación de una cuenta.
- `DELETE /usuarios/{id}`: Eliminación permanente de una cuenta, incluidos sus roles, listas de compra e ítems. Requiere rol administrador y no permite eliminar la cuenta autenticada.
- `DELETE /productos/bulk`: Eliminación masiva de productos maestros mediante arreglo de IDs.
- Gestión del catálogo y scraper mediante `/categorias`, `/productos`, `/productos-tienda`, `/supermercados` y `/criterios-busqueda`; las acciones de escritura y eliminación están protegidas para administradores.

## Estado Global (Zustand)
Gestionado en `src/features/auth/store/authStore.ts` (con re-export compatible en `src/store/authStore.ts`):
- **Estado**: `user` (id, email, nombre, rol), `token`, `isAuthenticated`, `isAdmin`.
- **Acciones**: `setAuth(user, token)` para login, `logout()` para cerrar sesión y limpiar persistencia en `localStorage`.
