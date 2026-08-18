# Contratos de la API

## GET /api/health

Comprueba que el servidor está activo.

- Éxito: `200 OK`

## GET /api/books

Lista los libros almacenados en memoria.

Filtros opcionales:

- `author`: búsqueda parcial sin diferenciar mayúsculas y minúsculas.
- `available`: solamente acepta `true` o `false`.

Los dos filtros pueden utilizarse al mismo tiempo.

- Éxito: `200 OK`
- Filtro inválido: `400 Bad Request`

## GET /api/books/:bookId

Busca un libro por identificador.

- Encontrado: `200 OK`
- Id inválido: `400 Bad Request`
- Libro inexistente: `404 Not Found`

## POST /api/books

Crea un nuevo libro. El servidor genera el id.

Ejemplo de body:

```json
{
  "title": "1984",
  "author": "George Orwell",
  "publicationYear": 1949,
  "available": true
}
```

- Creado: `201 Created`
- Datos inválidos: `400 Bad Request`

## PATCH /api/books/:bookId

Actualiza uno o varios campos permitidos.

Ejemplo:

```json
{
  "available": false
}
```

- Actualizado: `200 OK`
- Body o campos inválidos: `400 Bad Request`
- Libro inexistente: `404 Not Found`

## DELETE /api/books/:bookId

Elimina un libro.

- Eliminado: `204 No Content`
- Id inválido: `400 Bad Request`
- Libro inexistente: `404 Not Found`

## Ruta desconocida

Cualquier ruta que no exista responde:

- `404 Not Found`
- Respuesta en formato JSON.
