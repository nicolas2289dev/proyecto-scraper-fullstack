# Especificación Técnica de Integración - Endpoints Backend

Este documento detalla el contrato de integración de la API REST del Backend (Spring Boot con Spring Security y JWT) consumida por el Scraper de precios. Rige la separación estricta de capas y comunicación unidireccional desacoplada.

---

## Resumen de Endpoints

| Método | Endpoint | Seguridad | Propósito |
| :--- | :--- | :--- | :--- |
| **POST** | `/api/v1/auth/login` | Público | Autenticación del Scraper y obtención del token JWT (`ApiResponse`). |
| **GET** | `/api/v1/productos-tienda` | Privado (JWT) | [Fase 1] Obtención de mapeos producto-supermercado a refrescar. |
| **PUT** | `/api/v1/productos-tienda/{id}` | Privado (`ROLE_ADMIN`) | [Fase 1] Actualización de `urlEspecifica` descubierta por primera vez. |
| **POST** | `/api/v1/precios` | Privado (JWT) | [Fase 1] Registro individual de precios con marca temporal ISO 8601 UTC. |
| **GET** | `/api/v1/extractor/targets` | Privado (`ROLE_ADMIN`) | [Fase 2] Obtención de targets de descubrimiento (supermercado × keyword). |
| **POST** | `/api/v1/extractor/ingesta-masiva` | Privado (`ROLE_ADMIN`) | [Fase 2] Ingesta masiva de productos descubiertos en la grilla de búsqueda. |
| **POST** | `/api/v1/extractor/reiniciar-catalogo` | Privado (`ROLE_ADMIN`) | Purga controlada del catálogo maestro para re-ingestas limpias (administración). |
| **GET** | `/api/v1/productos/busqueda` | Público | **Solo referencia** — Buscador paginado de productos con precios y filtros para el frontend. |

---

## 1. Autenticación de Cliente (Login)

Flujo inicial público para que el bot de scraping se identifique y capture su token JWT temporal.

*   **Ruta**: `/api/v1/auth/login`
*   **Método**: `POST`
*   **Encabezados**:
    *   `Content-Type: application/json`

### Cuerpo de la Petición (JSON)
```json
{
  "email": "admin.scraper.tesis@gmail.com",
  "password": "password_seguro"
}
```

### Respuesta Exitosa (HTTP 200 OK)
Retorna la respuesta envuelta en `ApiResponse<LoginResponseDto>` con el token de acceso JWT dentro de `data.token`.
```json
{
  "status": 200,
  "message": "Login exitoso",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "email": "admin.scraper.tesis@gmail.com",
    "roles": [
      "ROLE_ADMIN"
    ]
  }
}
```

### Respuestas de Error
*   **HTTP 401 Unauthorized**: Ocurre al ingresar una contraseña o correo incorrectos.
    ```json
    {
      "message": "Credenciales inválidas"
    }
    ```
*   **HTTP 400 Bad Request**: Payload estructurado incorrectamente (ej: campos faltantes o formato de email inválido).

---

## 2. Obtención de Objetivos de Scraping

Consulta la base de datos de mapeos para saber qué URLs visitar y bajo qué identificador registrar los precios.

*   **Ruta**: `/api/v1/productos-tienda`
*   **Método**: `GET`
*   **Encabezados**:
    *   `Authorization: Bearer <token_jwt_capturado>`
    *   `Accept: application/json`

### Cuerpo de la Petición
*   *Vacío (No requiere payload de entrada)*.

### Respuesta Exitosa (HTTP 200 OK)
Devuelve un `ApiResponse<List<ProductoTiendaDto>>` con los mapeos producto-supermercado existentes (`ApiClient` extrae el arreglo desde `data`).
```json
{
  "status": 200,
  "message": null,
  "data": [
    {
      "id": 101,
      "productoId": 10,
      "productoNombre": "Picadillo De Carne",
      "productoMarca": "Swift",
      "supermercadoId": 1,
      "supermercadoNombre": "Comodín en Casa",
      "supermercadoUrlBase": "https://www.comodinencasa.com.ar",
      "urlEspecifica": "https://www.comodinencasa.com.ar/picadillo-swift-de-carne-x-90-gr/p",
      "codigoExterno": null,
      "urlImagen": "https://www.comodinencasa.com.ar/images/picadillo.jpg"
    },
    {
      "id": 102,
      "productoId": 10,
      "productoNombre": "Picadillo De Carne",
      "productoMarca": "Swift",
      "supermercadoId": 2,
      "supermercadoNombre": "Vea",
      "supermercadoUrlBase": "https://www.vea.com.ar",
      "urlEspecifica": "https://www.vea.com.ar/picadillo-de-carne-swift-90-gr/p",
      "codigoExterno": null,
      "urlImagen": "https://www.vea.com.ar/arquivos/ids/picadillo.jpg"
    }
  ]
}
```
*(Nota: Cuando `urlEspecifica` viene nulo o vacío, el scraper resuelve la URL en la tienda y la persiste mediante `PUT /api/v1/productos-tienda/{id}`).*

### Respuestas de Error
*   **HTTP 401 Unauthorized**: El token provisto ha expirado o es sintácticamente inválido. El scraper intentará renovarlo de inmediato en segundo plano.
*   **HTTP 403 Forbidden**: El usuario autenticado no posee el rol necesario (`ROLE_ADMIN`) para ver la lista de mapeos.

---

## 3. Persistencia de Precios Recolectados

Registra los resultados limpios del raspado en la base de datos temporal del backend.

*   **Ruta**: `/api/v1/precios`
*   **Método**: `POST`
*   **Encabezados**:
    *   `Authorization: Bearer <token_jwt_capturado>`
    *   `Content-Type: application/json`

### Cuerpo de la Petición (JSON)
*   `productoTiendaId`: ID extraído en la consulta anterior (corresponde a la llave del mapeo).
*   `precio`: Float limpio (sin separadores de miles y con punto decimal).
*   `fechaRecoleccion`: String con marca de tiempo UTC en formato ISO 8601 completo (`yyyy-MM-ddTHH:mm:ssZ`).

```json
{
  "productoTiendaId": 101,
  "precio": 8990.00,
  "fechaRecoleccion": "2026-05-27T00:48:56Z"
}
```

### Respuesta Exitosa (HTTP 201 Created)
Confirma la correcta persistencia del dato en la serie histórica envuelto en `ApiResponse<HistorialPrecioDto>`.
```json
{
  "status": 201,
  "message": "Precio registrado",
  "data": {
    "id": 500021,
    "productoTiendaId": 101,
    "productoId": 10,
    "productoNombre": "Picadillo De Carne",
    "supermercadoId": 1,
    "supermercadoNombre": "Comodín en Casa",
    "precio": 8990.00,
    "fechaRecoleccion": "2026-05-27T00:48:56"
  }
}
```

### Respuestas de Error
*   **HTTP 400 Bad Request**: Datos de entrada incompletos o tipos de datos mal formateados (ej: precio no numérico o fecha inválida).
*   **HTTP 401 Unauthorized**: Token de acceso ausente, inválido o caducado.
*   **HTTP 403 Forbidden**: Permisos de usuario insuficientes.
*   **HTTP 409 Conflict / 422 Unprocessable Entity**: Violación de integridad (ej: el `productoTiendaId` referenciado no existe en la base de datos de mapeos).

---

## 4. [v2.0] Obtención de Targets de Descubrimiento

Consulta la lista de combinaciones supermercado × keyword configuradas por el administrador.

*   **Ruta**: `/api/v1/extractor/targets`
*   **Método**: `GET`
*   **Encabezados**:
    *   `Authorization: Bearer <token_jwt_capturado>`
    *   `Accept: application/json`

### Respuesta Exitosa (HTTP 200 OK)
```json
{
  "status": 200,
  "message": "Targets de extracción generados: 6 combinaciones",
  "data": [
    {
      "supermercadoId": 1,
      "supermercadoNombre": "Comodin",
      "urlBase": "https://www.comodinencasa.com.ar",
      "palabraClave": "fideo",
      "categoriaId": 2,
      "categoriaNombre": "Almacén"
    },
    {
      "supermercadoId": 1,
      "supermercadoNombre": "Comodin",
      "urlBase": "https://www.comodinencasa.com.ar",
      "palabraClave": "arroz",
      "categoriaId": 2,
      "categoriaNombre": "Almacén"
    }
  ]
}
```

---

## 5. [v2.0] Ingesta Masiva de Productos Descubiertos

Envía todos los productos extraídos de la grilla de resultados para que el backend los normalice, deduplique y persista.

*   **Ruta**: `/api/v1/extractor/ingesta-masiva`
*   **Método**: `POST`
*   **Encabezados**:
    *   `Authorization: Bearer <token_jwt_capturado>`
    *   `Content-Type: application/json`

### Cuerpo de la Petición (JSON Array de `ItemIngestaDto`)
```json
[
  {
    "textoCrudoTienda": "Picadillo Swift De Carne x 90 Gr",
    "urlEspecifica": "https://www.comodinencasa.com.ar/picadillo-swift-de-carne-x-90-gr/p",
    "urlImagen": "https://www.comodinencasa.com.ar/images/picadillo.jpg",
    "precioActual": 1291.69,
    "disponibilidad": true,
    "supermercadoId": 1,
    "palabraClaveBuscada": "picadillo",
    "ean": "7790360720115",
    "marcaTienda": "Swift",
    "pesoValor": 90.0,
    "pesoUnidad": "g"
  },
  {
    "textoCrudoTienda": "Picadillo De Carne Swift 90 Gr",
    "urlEspecifica": "https://www.vea.com.ar/picadillo-de-carne-swift-90-gr/p",
    "urlImagen": "https://www.vea.com.ar/arquivos/ids/picadillo.jpg",
    "precioActual": 1295.00,
    "disponibilidad": true,
    "supermercadoId": 3,
    "palabraClaveBuscada": "picadillo",
    "ean": "7790360720115",
    "marcaTienda": "SWIFT",
    "pesoValor": 90.0,
    "pesoUnidad": "g"
  }
]
```
*(Nota: el backend unifica en cascada por `ean`, `clave_normalizada` o similitud Jaro-Winkler ≥ 0.92; los campos `urlImagen`, `ean`, `marcaTienda`, `pesoValor` y `pesoUnidad` son opcionales).*

### Respuesta Exitosa (HTTP 200 OK)
```json
{
  "status": 200,
  "message": "Ingesta masiva procesada exitosamente.",
  "data": {
    "procesados": 2,
    "nuevosProductos": 1,
    "productosUnificados": 1,
    "preciosRegistrados": 2,
    "errores": 0
  }
}
```

### Respuestas de Error
*   **HTTP 400 Bad Request**: Lista vacía o campos obligatorios faltantes.
*   **HTTP 401 Unauthorized**: Token ausente o expirado.
*   **HTTP 403 Forbidden**: El usuario no tiene `ROLE_ADMIN`.

---

## Referencia: Endpoints de Consumo del Frontend (No usados por el Scraper)

Estos endpoints son generados por el backend a partir de los datos recolectados por el scraper, pero son consumidos directamente por la aplicación frontend (React). Se documentan aquí como referencia de la arquitectura completa.

### GET /api/v1/productos/busqueda

Permite al usuario final buscar productos y ver sus precios comparativos en tiempo real, cruzando el catálogo maestro con el último precio registrado por supermercado.

*   **Ruta**: `/api/v1/productos/busqueda`
*   **Método**: `GET`
*   **Seguridad**: Público (`permitAll` — no requiere JWT)
*   **Query Params**:
    *   `q` (opcional): Término de búsqueda por nombre genérico o marca del producto. Si se omite, devuelve todos.
    *   `supermercadoId` (opcional): Filtra ofertas por supermercado.
    *   `marca` (opcional): Filtra por marca comercial.
    *   `categoriaId` (opcional): Filtra por categoría del producto.
    *   `page` (opcional, default `0`): Número de página.
    *   `size` (opcional, default `12`): Resultados por página.
    *   `sort` (opcional): Campo y dirección de ordenamiento.

### Respuesta Exitosa (HTTP 200 OK)
```json
{
  "status": 200,
  "message": null,
  "data": {
    "content": [
      {
        "id": 5,
        "marca": "Lucchetti",
        "nombreGenerico": "Fideos Spaghetti",
        "categoria": "Pastas",
        "pesoUnidad": "g",
        "pesoValor": 500.0,
        "varianteEspecifica": null,
        "urlEspecifica": "https://www.vea.com.ar/fideos-lucchetti-spaghetti-500g/p",
        "supermercado": "Vea",
        "urlImagen": "https://www.vea.com.ar/medias/fideos-lucchetti.jpg",
        "precio": 1250.50
      }
    ],
    "totalElements": 1,
    "totalPages": 1,
    "number": 0,
    "size": 10
  }
}
```

> **Nota arquitectural:** Los datos que devuelve este endpoint son generados por el pipeline de ingesta del scraper (`POST /api/v1/extractor/ingesta-masiva`). El scraper alimenta el sistema; el frontend consume los resultados a través de este endpoint de búsqueda.
