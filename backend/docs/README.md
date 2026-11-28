# Proyecto Tesis - Backend (Spring Boot)

Este backend implementa autenticación stateless con JWT, gestión de usuarios y roles (RBAC), catálogo maestro normalizado con unificación multitienda, sucursales geolocalizadas, listas de compras, optimización de circuito de compra, historial de precios y endpoints de ingesta para el scraper en PostgreSQL.

## Arquitectura
- Framework: **Spring Boot 3.3.2** (Java 17)
- Persistencia: **Spring Data JPA / Hibernate**
- Seguridad: **Spring Security + JWT** (`jjwt 0.11.5`, BCrypt)
- Validación: `spring-boot-starter-validation`
- Base de datos: **PostgreSQL** (local o Supabase)
- Empaquetado y pruebas: **Maven** + **JUnit 5** + **Mockito** + **Spring MockMvc**

## Módulos clave (`src/main/java/com/tesis/demo/`)

### Modelos JPA (`model/`)
- `Usuario.java`, `Rol.java`, `UsuarioRol.java`
- `Categoria.java`, `CriterioBusqueda.java`, `Marca.java`, `Producto.java`
- `Supermercado.java`, `Sucursal.java`, `ProductoTienda.java`, `HistorialPrecio.java`
- `ListaCompra.java`, `ItemLista.java`

### Repositorios (`repository/`)
- `UsuarioRepository.java`, `RolRepository.java`, `UsuarioRolRepository.java`
- `CategoriaRepository.java`, `CriterioBusquedaRepository.java`, `MarcaRepository.java`, `ProductoRepository.java`
- `SupermercadoRepository.java`, `SucursalRepository.java`, `ProductoTiendaRepository.java`, `HistorialPrecioRepository.java`
- `ListaCompraRepository.java`, `ItemListaRepository.java`

### Controladores y Servicios (`controller/` y `service/`)
- **Autenticación y Usuarios:** `AuthController`, `AuthService`/`Impl`, `UsersController`, `UsuarioService`/`Impl`
- **Catálogo y Marcas:** `CategoriaController`, `CategoriaService`/`Impl`, `ProductoController`, `ProductoService`/`Impl`, `CriterioBusquedaController`, `CriterioBusquedaService`/`Impl`
- **Tiendas, Sucursales y Precios:** `SupermercadoController`, `SupermercadoService`/`Impl`, `SucursalController`, `SucursalService`/`Impl`, `ProductoTiendaController`, `ProductoTiendaService`/`Impl`, `HistorialPrecioController`, `HistorialPrecioService`/`Impl`
- **Extracción y Normalización:** `ExtractorController`, `IngestaService`/`Impl`, `NormalizacionService`/`Impl`
- **Listas y Optimización:** `ListaCompraController`, `ListaCompraService`/`Impl`, `ItemListaController`, `ItemListaService`/`Impl`, `OptimizacionController`, `OptimizacionService`/`Impl`

### Seguridad, Configuración y Excepciones
- `security/`: `SecurityConfig.java`, `JwtService.java`, `JwtAuthenticationFilter.java`
- `config/`: `CorsConfig.java`, `DataInitializer.java`
- `exception/`: `GlobalExceptionHandler.java`, `ConflictException.java`, `ResourceNotFoundException.java`
- `util/`: `SupermercadoNameNormalizer.java`

### DTOs (`dto/`)
- **Respuesta y Auth:** `ApiResponse`, `LoginRequestDto`, `LoginResponseDto`, `UsuarioCreateDto`, `UsuarioDto`, `UsuarioEstadoDto`, `RolDto`, `AssignRoleDto`
- **Catálogo e Ingesta:** `CategoriaDto`, `CriterioBusquedaDto`, `ProductoDto`, `ProductoBusquedaDto`, `ProductoComparativoDto`, `ProductoNormalizadoDto`, `ProductoTiendaDto`, `ProductoTiendaOfertaDto`, `SupermercadoDto`, `SucursalDto`, `HistorialPrecioCreateDto`, `HistorialPrecioDto`, `ItemIngestaDto`, `IngestaResultadoDto`
- **Listas y Optimización:** `ListaCompraCreateDto`, `ListaCompraDto`, `ListaCompraDetalleDto`, `ItemListaCreateDto`, `ItemListaDto`, `ItemListaConPrecioDto`, `ProductoOptimoDto`, `TiendaOptimaDto`, `OptimizacionCompraDto`

## Dependencias relevantes (`pom.xml`)
- `spring-boot-starter-web`, `spring-boot-starter-data-jpa`, `spring-boot-starter-validation`, `spring-boot-starter-security`
- `jjwt-api`, `jjwt-impl`, `jjwt-jackson` (`0.11.5`), `nimbus-jose-jwt` (`9.37.3`)
- `postgresql`, `lombok`, `spring-boot-starter-test`

## Configuración y Pruebas

Archivo principal: `src/main/resources/application.properties` (`server.port=8080`, datasource PostgreSQL y `security.jwt.secret`).

```bash
# Ejecutar batería completa de pruebas (39 tests: unitarias, servicio, contexto e integración MockMvc)
mvn test
```

Consulta `docs/setup.md` para variables de entorno, Docker y despliegue.  
Consulta `docs/endpoints.md` para contratos REST, DTOs y políticas de seguridad.
