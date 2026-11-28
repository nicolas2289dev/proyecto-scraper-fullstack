# Historial de tareas ejecutadas

## [v2.8] - Modelo de Sucursales Geolocalizadas y Endpoint Público
- **Entidad `Sucursal` y Persistencia (`sucursales`):**
  - Creado el modelo JPA `Sucursal` asociado a `Supermercado` con campos `nombreSucursal`, `direccion`, `ciudad`, `latitud` y `longitud`.
  - Implementados `SucursalDto`, `SucursalRepository` (con `JOIN FETCH` para evitar N+1), `SucursalService` y `SucursalServiceImpl`.
- **Endpoint REST y Seguridad:**
  - Creado `SucursalController` con el endpoint público `GET /api/v1/sucursales` (soporta filtro opcional `?supermercadoId=`).
  - Habilitado acceso público (`permitAll`) en `SecurityConfig`.
- **Seed de Sucursales de Jujuy (`DataInitializer`):**
  - Precarga automática idempotente de las sucursales reales geolocalizadas de Comodín, Día y Vea en San Salvador de Jujuy, Palpalá y Perico.
- **Tests Unitarios:**
  - Añadido `SucursalServiceImplTest` validando la consulta general y filtrada por supermercado.

## [v2.7] - Enriquecimiento de DTOs de Ítems de Lista con Metadatos e Imagen
- **Ampliación de `ItemListaDto` e `ItemListaConPrecioDto`:**
  - Se agregaron los campos `varianteEspecifica` (String), `pesoValor` (BigDecimal), `pesoUnidad` (String) y `urlImagen` (String).
  - Los constructores preexistentes se mantuvieron con sobrecargas para garantizar retrocompatibilidad total.
- **Resolución de Imagen Multitienda en Servicios:**
  - Actualizado `ItemListaServiceImpl` y `ListaCompraServiceImpl` para extraer variante y presentación desde la entidad `Producto`.
  - Inyección de `ProductoTiendaRepository` para consultar la imagen asociada al par `(productoId, supermercadoId)` con fallback automático a cualquier tienda con imagen disponible.
- **Tests Unitarios:**
  - Actualizado `ListaCompraServiceImplTest` para validar los 4 nuevos campos en el mapeo de ítems con precio.

## [v2.6.1] - Eliminación Administrativa de Usuarios
- **Endpoints y seguridad:**
  - Añadido `DELETE /api/v1/usuarios/{id}`, protegido para los roles `ADMIN` y `ADMINISTRADOR`.
  - Se impide que el administrador autenticado elimine su propia cuenta; el backend responde HTTP 409 Conflict.
  - Cuando el ID no corresponde a un usuario existente, el backend responde HTTP 404 Not Found.
- **Integridad de datos:**
  - La operación se ejecuta en una transacción y elimina los roles asociados, los ítems de las listas de compra, las listas del usuario y finalmente la cuenta.
- **Panel de administración:**
  - Incorporado el botón de eliminación con confirmación explícita y advertencia de los datos asociados que se eliminarán.

## [v2.6] - Soporte de Filtro por Categoría en Búsqueda y Optimización de Catálogo
- **Filtro por Categoría en Catálogo (`GET /api/v1/productos/busqueda`):**
  - Añadido el query param opcional `categoriaId` (Long) en el endpoint de búsqueda combinada con precios.
  - Actualizado `ProductoService` y `ProductoServiceImpl` para propagar el filtro de categoría hacia la capa de persistencia.
  - Modificada la consulta en `ProductoRepository` / `HistorialPrecioRepository` para condicionar por `p.categoria.id = :categoriaId` cuando se provee el parámetro.
  - Actualizado `ProductoController.buscar` (`GET /api/v1/productos`) para soportar `categoriaId`.
- **Compatibilidad y Tests:**
  - Actualizados los tests unitarios y de integración (`ProductoServiceBuscarConPreciosTest`) verificando el comportamiento con y sin filtro de categoría.

## [v2.5] - Unificación de Catálogo Maestro y Normalización Robusta
- **Unificación Multitienda:**
  - Implementado modelo de catálogo unificado: un único registro físico en la tabla `productos` vinculado a múltiples ofertas en `productos_tienda`.
  - Agregado soporte para código de barras `ean` en `Producto` y restricción única `uk_productos_ean`.
  - Creada columna `clave_normalizada` e índice único compuesto `(categoria_id, clave_normalizada)` para garantizar la deduplicación a nivel de base de datos.
  - Agregada restricción única `(producto_id, supermercado_id)` en `productos_tienda`.
  - Corregido `HistorialPrecioRepository.buscarProductosConPrecios` para seleccionar directamente `p.id` (ID del producto maestro), permitiendo que la adición a listas de compras vincule al producto maestro correcto.
- **Normalización Inteligente por Tokens (Independiente del Orden):**
  - Refactorizado `NormalizacionServiceImpl` para aislar marca y variante sin depender del orden de los términos en el título (ej: "Picadillo De Carne Swift" asigna marca "Swift" y variante "Carne", corrigiendo el fallo previo de Vea donde asignaba marca "Carne").
  - Canonización de pesos y volúmenes: conversión automática a unidades base (`1 kg == 1000 g`, `1.5 l == 1500 ml`), eliminando discrepancias de formato entre tiendas.
  - Creada nueva entidad `Marca` y `MarcaRepository` para gestionar el diccionario de marcas en base de datos.
- **Pipeline de Ingesta Masiva y Reinicio:**
  - `IngestaServiceImpl` resuelve el producto maestro mediante un esquema jerárquico de 3 niveles: (1) coincidencia exacta por EAN, (2) huella determinista por clave normalizada, (3) similitud tolerante Jaro-Winkler sobre la marca sin contradicción de EAN.
  - Auto-aprendizaje de marcas: las marcas informadas por las tiendas se incorporan dinámicamente al diccionario `marcas`.
  - Añadido endpoint administrativo `POST /api/v1/extractor/reiniciar-catalogo` para purgar limpiamente el catálogo (`historial_precios`, `items_lista`, `productos_tienda`, `productos`, `marcas`) y permitir re-ingestas desde cero.
- **Pruebas:**
  - Creado `NormalizacionServiceTest` con 13 pruebas unitarias sobre títulos reales de Comodín, Día y Vea.
  - Creado `IngestaServiceUnificacionTest` con 7 pruebas de integración en memoria para verificar unificación multitienda e idempotencia.

## [v2.4] - Filtro Dinámico por Marca
- **Endpoints:**
  - Se modificó `GET /api/v1/productos/busqueda` para aceptar el query param opcional `marca` y filtrar los resultados.
  - Se añadió `GET /api/v1/productos/busqueda/marcas` para obtener la lista de marcas únicas disponibles, permitiendo llenar listas desplegables dependientes de la búsqueda activa.
- **Repositorio:**
  - Se añadió lógica en `HistorialPrecioRepository` para extraer las marcas únicas filtradas (`obtenerMarcasDisponibles`).

## [v2.3] - Panel de Administración, Seguridad y Endpoints de Búsqueda
- **Seguridad y Permisos:** 
  - Se habilitaron como públicos los endpoints de lectura (`GET`) para productos, precios y supermercados.
  - Se restringieron las mutaciones (crear, editar, eliminar) de catálogos y tiendas exclusivamente a roles `ADMIN` y `ADMINISTRADOR`.
- **Panel de Administración:**
  - Añadido el endpoint `PATCH /api/v1/usuarios/{id}/estado` para inhabilitar o reactivar usuarios (impidiendo que un administrador se inhabilite a sí mismo).
  - Creado `DataInitializer` para poblar automáticamente la base de datos en entornos de desarrollo con roles (`ADMIN`, `USER`), supermercados básicos y usuarios de prueba.
- **Búsqueda y Comparativa:**
  - Añadido el endpoint `GET /api/v1/productos/comparativo/todos` para devolver la grilla de productos con su último precio.
  - Añadido el endpoint `GET /api/v1/precios/buscar` para buscar productos por nombre o supermercado con su precio más reciente. *(Ahora obsoleto a favor de /busqueda)*.
  - Creado `ProductoBusquedaDto` para aplanar la respuesta de la información del producto, el supermercado y el precio actual.
  - Añadida consulta JPQL optimizada en `HistorialPrecioRepository` para extraer el último precio de cada tienda mediante subconsultas.
  - Expuesto nuevo endpoint `GET /api/v1/productos/busqueda` que une el maestro de productos con su último precio registrado y es accesible por cualquier usuario autenticado, reemplazando a la antigua ruta.
- **Correcciones (Hotfixes):**
  - Se parcheó un error de casteo en PostgreSQL (`no existe la función lower(bytea)`) forzando un `CAST(:query AS string)` en el respositorio JPQL.
  - Se corrigió el error visual de truncamiento del peso (de `90` a `9`) en la interfaz cambiando `CAST(p.peso_valor AS CHAR)` a `VARCHAR` en la consulta nativa SQL.
  - Se actualizó completamente el Frontend (`Home.tsx`, `productoApi.ts`) para consumir el nuevo endpoint `/busqueda` paginado, incluyendo controles visuales y estado de paginación real.
  - Se delegó el ordenamiento por precio directamente al backend mediante la interfaz `PaginaProductos` y el envío dinámico del parámetro `sort` desde React.
  - Se añadió un ordenamiento por defecto estable (`sort = {"productoTienda.id"}`) en el endpoint `GET /api/v1/productos/busqueda` del backend para garantizar la consistencia en la paginación.
- **Manejo de Errores:**
  - Implementado `GlobalExceptionHandler` para centralizar y estandarizar las respuestas de error en formato `ApiResponse`.
## [v2.2] - Persistencia de Imágenes de Productos
- Añadido el campo `urlImagen` al modelo `ProductoTienda` (columna `url_imagen` tipo `TEXT`) para persistir la URL de la imagen del producto obtenida directamente del supermercado.
- Actualizado `ItemIngestaDto` para recibir `urlImagen` en el payload de ingesta masiva desde el scraper.
- Modificado `IngestaServiceImpl` para guardar la URL de la imagen al crear nuevos mapeos o actualizarla si difiere de la existente.
- Actualizado `ProductoTiendaDto` y el mapeo en `ProductoTiendaServiceImpl` para devolver `urlImagen` en las respuestas de la API.

## [v2.1] - Validación Semántica y Filtro Léxico en Ingesta Masiva
- Agregado el método `esItemCompatible` en `NormalizacionService` e implementado en `NormalizacionServiceImpl` para validar que el texto crudo del producto corresponda a la palabra clave buscada.
  - **Filtro Positivo:** Requiere que el título contenga la palabra clave o su singular (ej: "sardina" o "sardinas"). Flexibilidad añadida para que "chocolatada" acepte "chocolate" + "leche"/"bebida".
  - **Filtro Negativo:** Excluye falsos positivos semánticos en categorías propensas a agrupamiento en buscadores (ej: excluye "atún", "caballa", "anchoa" si la búsqueda era "sardinas"; excluye "paté" si la búsqueda era "picadillo").
- Refactorizado `IngestaServiceImpl` para invocar la validación antes de crear o asociar productos.
- Mejorado el manejo de excepciones en la ingesta masiva: los descartes por validación semántica lanzan `IllegalArgumentException` y se registran como advertencias (`log.warn`) limpias sin trazas de excepción en la consola del servidor, mientras que los errores inesperados siguen registrando trazas de error completas.

## [v2.0] - Descubrimiento y Poblamiento Automático de Catálogo con Normalización Inteligente

### Nueva Tabla y Entidad: criterios_busqueda
- Creada la entidad JPA `CriterioBusqueda` (tabla `criterios_busqueda`) con campos `id`, `termino_busqueda` y FK `categoria_id`.
- Creado `CriterioBusquedaRepository` con consultas por categoría y búsqueda por término.
- Creados `CriterioBusquedaService`, `CriterioBusquedaServiceImpl`, `CriterioBusquedaDto`.
- Creado `CriterioBusquedaController` con CRUD completo en `/api/v1/criterios-busqueda`.

### Modificación del Catálogo Maestro (tabla productos)
- Añadidos 3 campos atómicos a la entidad `Producto`: `variante_especifica` (String), `peso_valor` (Double), `peso_unidad` (String).
- Actualizado `ProductoDto` con los nuevos campos.
- Refactorizado `ProductoServiceImpl`: método `mapDtoToEntity()` centraliza el mapeo; `toDto()` es ahora `public` para reutilización interna.
- Añadida query `findAllByNombreGenericoIgnoreCase()` en `ProductoRepository` para carga de candidatos en similitud.

### Módulo de Normalización Inteligente
- Creado `NormalizacionService` e `NormalizacionServiceImpl` implementando:
  - **Regex de peso/volumen**: parsea "500g", "500 gr", "500 gramos", "x 500 Gr", "1kg", "1 kilo", "750ml", "1 litro", "750cc" → (`pesoValor`, `pesoUnidad`).
  - **Algoritmo Jaro-Winkler en Java puro** (sin dependencias externas), umbral configurable (default 0.92).
  - **Heurística de extracción marca/variante**: tokenización del texto restante tras quitar keyword y peso.
  - Método `esSimilar()` para comparación completa (peso exacto + Jaro-Winkler en marca/variante).
- Creado `ProductoNormalizadoDto` como DTO interno del pipeline de normalización.

### Módulo de Ingesta Masiva
- Creado `ItemIngestaDto` (DTO de entrada del scraper): `textoCrudoTienda`, `urlEspecifica`, `precioActual`, `disponibilidad`, `supermercadoId`, `palabraClaveBuscada`.
- Creado `IngestaResultadoDto` (DTO de respuesta): `procesados`, `nuevosProductos`, `productosUnificados`, `preciosRegistrados`, `errores`.
- Creados `IngestaService` e `IngestaServiceImpl` con pipeline transaccional de 6 pasos:
  1. Normalizar texto crudo → campos atómicos.
  2. Buscar candidatos por `nombreGenerico` + similitud Jaro-Winkler.
  3. Crear o reusar `Producto` maestro.
  4. Resolver `Supermercado` por ID.
  5. Crear o actualizar `ProductoTienda` (con URL).
  6. Persistir `HistorialPrecio`.
- Creado `ExtractorController` con endpoints:
  - `GET /api/v1/extractor/targets`: producto cartesiano `supermercados × criterios_busqueda`.
  - `POST /api/v1/extractor/ingesta-masiva`: ingesta batch con resumen estadístico.

---

## Flexibilización de URLs y Scraping por Nombre
- Modificado `ProductoTiendaDto` para quitar la validación `@NotBlank` de `urlEspecifica`, permitiendo asociar un producto a un supermercado sin requerir una URL de antemano.
- Agregados los campos `productoMarca` y `supermercadoUrlBase` en `ProductoTiendaDto`.
- Modificado `ProductoTiendaServiceImpl` para mapear los nuevos campos en `mapToDto`.

## Seguridad y autenticación
- Añadidas dependencias de Spring Security y JWT en pom.xml.
- Implementado JwtService para generar/validar tokens.
- Creado JwtAuthenticationFilter para procesar Authorization Bearer.
- Configurado SecurityConfig: stateless, filtros y rutas públicas.
- Endpoint de login: POST /api/v1/auth/login (AuthController + AuthService/Impl).
- Refactor: lógica de login movida a AuthService/Impl.
- Creado paquete dto y DTOs de autenticación (LoginRequestDto, LoginResponseDto).
- Se habilitó CORS para React y se activó en SecurityConfig.
- **Corrección**: Actualizado `JwtAuthenticationFilter` para manejar correctamente el prefijo `ROLE_` en los roles del token, solucionando errores 403 (Forbidden).

## Modelo y persistencia
- Entidades JPA: Usuario, Rol, UsuarioRol.
- Entidades del Módulo de Catálogo Maestro: Categoria, Supermercado, Producto, ProductoTienda.
- Entidades del Módulo de Precios: HistorialPrecio (Series de tiempo).
- Entidades del Módulo de Listas de Compras: ListaCompra (actualizada con campo `favorita`), ItemLista.
- Repositorios JPA: UsuarioRepository, RolRepository, UsuarioRolRepository, ListaCompraRepository.
- Método existsByUsuarioAndRol en UsuarioRolRepository para evitar duplicados.

## Usuarios y roles
- UsersController con endpoints:
  - POST /api/v1/usuarios (registro público).
  - GET /api/v1/usuarios (listado con JWT).
  - POST /api/v1/usuarios/{id}/roles (asignación de rol).
  - POST /api/v1/usuarios/roles (crear rol).
  - GET /api/v1/usuarios/roles (listar roles).
- UsuarioService/Impl: registrar, listar, asignarRol, crearRol, listarRoles.
- DTOs para usuarios: UsuarioCreateDto, UsuarioDto, AssignRoleDto, RolDto.
- ApiResponse agregado para estandarizar respuestas con status numérico, message y data.
- **Mejora**: `UsuarioDto` ahora incluye la lista de roles del usuario.

## Mis Listas 
- Creado `ListaCompraController` con CRUD completo para la gestión de listas personales.
- Implementado `ListaCompraService` y `ListaCompraServiceImpl` con lógica de negocio y validación de propietario.
- Añadidos DTOs: `ListaCompraDto` y `ListaCompraCreateDto`.
- Endpoint `PATCH /api/v1/listas/{id}/favorita` para marcar listas destacadas.
- Integración de `Principal` en el controlador para una identificación robusta del usuario autenticado.
- **Mejora**: Los endpoints `GET /api/v1/listas` y `GET /api/v1/listas/{id}` ahora devuelven `ListaCompraDetalleDto`, incluyendo los ítems de la lista con sus precios unitarios, totales y el supermercado del último precio conocido, así como el total estimado de la lista.
- **Mejora**: `ListaCompraService` ahora utiliza `HistorialPrecioService` para obtener el último precio de cada producto maestro en la lista.

## Estructura de Tiendas
- Implementado Módulo de Estructura de Tiendas (Supermercados y ProductoTienda).
- Creados DTOs: `SupermercadoDto`, `ProductoTiendaDto`.
- Creados servicios e implementaciones: `SupermercadoService`, `ProductoTiendaService`.
- Creados controladores: `SupermercadoController`, `ProductoTiendaController`.
- Endpoints añadidos para gestión CRUD de supermercados y mapeo de productos para scraping.
- Documentación de endpoints actualizada en `endpoints.md`.

## Precios
- Implementado `HistorialPrecioRepository` para persistir la serie temporal de capturas del scraper.
- Añadidos DTOs: `HistorialPrecioCreateDto` y `HistorialPrecioDto`.
- Implementados `HistorialPrecioService` y `HistorialPrecioServiceImpl`.
- Creado `HistorialPrecioController` con endpoints para registrar capturas, consultar historial y obtener el último precio disponible.
- El registro de precios utiliza `producto_tienda` como pivote entre el producto maestro y la tienda origen.
- Documentación de endpoints actualizada para soportar el flujo futuro del scraper.

## Items de Lista
- Implementado `ItemListaRepository` para gestionar el detalle de productos dentro de cada lista.
- Añadidos DTOs: `ItemListaCreateDto` y `ItemListaDto`.
- Implementados `ItemListaService` y `ItemListaServiceImpl` con validación de propietario de la lista.
- Creado `ItemListaController` con CRUD completo para los items de una lista.
- Se evita duplicar el mismo producto maestro dentro de una misma lista.
- La eliminación de listas ahora limpia previamente sus items para mantener integridad referencial.

## Optimizador de Compras
- Implementado `OptimizacionService` y `OptimizacionServiceImpl` con la lógica del algoritmo de circuito de compra óptimo.
- Creados DTOs: `ProductoOptimoDto`, `TiendaOptimaDto`, `OptimizacionCompraDto`.
- Creado `OptimizacionController` con el endpoint `GET /api/v1/listas/{id}/circuito-optimo`.
- El algoritmo selecciona el supermercado con el precio más bajo para cada ítem, con una heurística para priorizar tiendas ya seleccionadas en caso de empate.
- Calcula el ahorro total comparado con el escenario más caro.
- Maneja productos sin precio disponible.
- **Corrección**: Se resolvió un error de compilación en `OptimizacionServiceImpl.java` relacionado con el uso de variables no finales en expresiones lambda.

## Dashboard de Tendencias
- Implementado el seguimiento de historial de precios por Producto Maestro.
- Nuevo método `listarHistoricoPorProductoMaestro` en `HistorialPrecioService` e `HistorialPrecioServiceImpl`.
- El servicio consolida historiales de precios de todos los supermercados vinculados a un producto genérico y los ordena cronológicamente.
- Nuevo endpoint `GET /api/v1/precios/producto-maestro/{productoId}/historico` en `HistorialPrecioController`.

## Configuración
- application.properties con datasource PostgreSQL y JPA.
- Opción de uso de Supabase como base de datos (sslmode=require) mediante variables de entorno.

## Validación
- Etapa inicial validada mediante compilaciones Maven; ampliada posteriormente con batería automatizada de 39 pruebas en JUnit 5, Mockito y Spring MockMvc (`mvn test`).
