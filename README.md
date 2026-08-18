# API HTTP de Biblioteca

Mini-proyecto desarrollado con Node.js y TypeScript para administrar una colección de libros almacenada en memoria.

El proyecto utiliza el módulo nativo `node:http`. No utiliza Express ni una base de datos.

## Autor

Cristihan David Ballen Contreras

## Requisitos

- Node.js 20 o superior
- npm

## Instalación

```bash
npm install
```

## Ejecutar en desarrollo

```bash
npm run dev
```

El servidor queda disponible en:

```text
http://localhost:3000
```

## Verificar y compilar

```bash
npm run check
```

## Ejecutar la versión compilada

```bash
npm run build
npm start
```

## Modelo de libro

Cada libro contiene los siguientes campos:

```ts
interface Book {
  id: number;
  title: string;
  author: string;
  publicationYear: number;
  available: boolean;
}
```

## Endpoints

| Método | Ruta | Función | Éxito |
|---|---|---|---|
| GET | `/api/health` | Verificar el servidor | 200 |
| GET | `/api/books` | Listar libros | 200 |
| GET | `/api/books?author=...` | Filtrar por autor | 200 |
| GET | `/api/books?available=true` | Filtrar por disponibilidad | 200 |
| GET | `/api/books/:bookId` | Consultar por id | 200 |
| POST | `/api/books` | Crear un libro | 201 |
| PATCH | `/api/books/:bookId` | Actualizar un libro | 200 |
| DELETE | `/api/books/:bookId` | Eliminar un libro | 204 |

## Ejemplos

### Consultar todos los libros

```bash
curl.exe -i http://localhost:3000/api/books
```

### Filtrar por autor

```bash
curl.exe -i "http://localhost:3000/api/books?author=gabriel"
```

### Filtrar por disponibilidad

```bash
curl.exe -i "http://localhost:3000/api/books?available=true"
```

### Crear un libro

```bash
curl.exe -i -X POST http://localhost:3000/api/books -H "Content-Type: application/json" -d "{\"title\":\"1984\",\"author\":\"George Orwell\",\"publicationYear\":1949,\"available\":true}"
```

### Actualizar un libro

```bash
curl.exe -i -X PATCH http://localhost:3000/api/books/1 -H "Content-Type: application/json" -d "{\"available\":false}"
```

### Eliminar un libro

```bash
curl.exe -i -X DELETE http://localhost:3000/api/books/1
```

## Validaciones principales

- El `id` debe ser entero positivo.
- `title` y `author` son obligatorios y no pueden quedar vacíos.
- `publicationYear` debe estar entre 1450 y el año actual.
- `available` debe ser booleano.
- En `POST`, el cliente no puede enviar el `id`.
- En `PATCH`, solamente se pueden modificar `title`, `author`, `publicationYear` y `available`.
- `DELETE` responde con código 204 y sin contenido.

## Limitación

Los libros se guardan en un arreglo en memoria. Al reiniciar el servidor se pierden los cambios realizados durante la ejecución.

## Documentación adicional

La tabla detallada de contratos se encuentra en `docs/endpoints.md` y las pruebas realizadas están en `evidencias/pruebas.txt`.
