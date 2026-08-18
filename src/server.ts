import {
  createServer,
  type IncomingMessage,
  type ServerResponse,
} from "node:http";
import { URL } from "node:url";

interface Book {
  id: number;
  title: string;
  author: string;
  publicationYear: number;
  available: boolean;
}

const PORT = Number(process.env.PORT ?? 3000);
const CURRENT_YEAR = new Date().getFullYear();

const books: Book[] = [
  {
    id: 1,
    title: "Cien años de soledad",
    author: "Gabriel García Márquez",
    publicationYear: 1967,
    available: true,
  },
  {
    id: 2,
    title: "El principito",
    author: "Antoine de Saint-Exupéry",
    publicationYear: 1943,
    available: false,
  },
  {
    id: 3,
    title: "Don Quijote de la Mancha",
    author: "Miguel de Cervantes",
    publicationYear: 1605,
    available: true,
  },
];

function sendJson(
  response: ServerResponse,
  statusCode: number,
  payload: unknown,
): void {
  response.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
  });

  response.end(JSON.stringify(payload));
}

async function readJsonBody(request: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];

  for await (const chunk of request) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }

  if (chunks.length === 0) {
    return {};
  }

  return JSON.parse(Buffer.concat(chunks).toString("utf-8"));
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function getBookId(pathname: string): number | null {
  const parts = pathname.split("/").filter(Boolean);

  if (parts.length !== 3 || parts[0] !== "api" || parts[1] !== "books") {
    return null;
  }

  const bookId = Number(parts[2]);

  if (!Number.isInteger(bookId) || bookId <= 0) {
    return -1;
  }

  return bookId;
}

const server = createServer(async (request, response) => {
  try {
    const method = request.method ?? "GET";
    const requestUrl = new URL(
      request.url ?? "/",
      `http://${request.headers.host ?? "localhost"}`,
    );

    const { pathname, searchParams } = requestUrl;

    // Verificar que el servidor esté funcionando.
    if (method === "GET" && pathname === "/api/health") {
      sendJson(response, 200, {
        status: "ok",
        booksInMemory: books.length,
        timestamp: new Date().toISOString(),
      });
      return;
    }

    // Listar libros y aplicar filtros opcionales.
    if (method === "GET" && pathname === "/api/books") {
      const author = searchParams.get("author");
      const available = searchParams.get("available");

      if (available !== null && available !== "true" && available !== "false") {
        sendJson(response, 400, {
          error: "VALIDATION_ERROR",
          message: "El filtro available solo puede ser true o false",
        });
        return;
      }

      let result = [...books];

      if (author !== null) {
        const authorSearch = author.trim().toLowerCase();
        result = result.filter((book) =>
          book.author.toLowerCase().includes(authorSearch),
        );
      }

      if (available !== null) {
        const isAvailable = available === "true";
        result = result.filter((book) => book.available === isAvailable);
      }

      sendJson(response, 200, {
        data: result,
        total: result.length,
      });
      return;
    }

    const bookId = getBookId(pathname);

    // Consultar un libro por identificador.
    if (method === "GET" && bookId !== null) {
      if (bookId === -1) {
        sendJson(response, 400, {
          error: "VALIDATION_ERROR",
          message: "El bookId debe ser un número entero positivo",
        });
        return;
      }

      const book = books.find((item) => item.id === bookId);

      if (!book) {
        sendJson(response, 404, {
          error: "BOOK_NOT_FOUND",
          message: "No existe un libro con el identificador solicitado",
        });
        return;
      }

      sendJson(response, 200, { data: book });
      return;
    }

    // Crear un libro nuevo.
    if (method === "POST" && pathname === "/api/books") {
      const body = await readJsonBody(request);

      if (!isObject(body)) {
        sendJson(response, 400, {
          error: "VALIDATION_ERROR",
          message: "El body debe ser un objeto JSON",
        });
        return;
      }

      if ("id" in body) {
        sendJson(response, 400, {
          error: "VALIDATION_ERROR",
          message: "El id es generado por el servidor y no debe enviarse",
        });
        return;
      }

      if (typeof body.title !== "string" || body.title.trim() === "") {
        sendJson(response, 400, {
          error: "VALIDATION_ERROR",
          message: "El campo title es obligatorio",
        });
        return;
      }

      if (typeof body.author !== "string" || body.author.trim() === "") {
        sendJson(response, 400, {
          error: "VALIDATION_ERROR",
          message: "El campo author es obligatorio",
        });
        return;
      }

      if (
        typeof body.publicationYear !== "number" ||
        !Number.isInteger(body.publicationYear) ||
        body.publicationYear < 1450 ||
        body.publicationYear > CURRENT_YEAR
      ) {
        sendJson(response, 400, {
          error: "VALIDATION_ERROR",
          message: `publicationYear debe ser un entero entre 1450 y ${CURRENT_YEAR}`,
        });
        return;
      }

      if (typeof body.available !== "boolean") {
        sendJson(response, 400, {
          error: "VALIDATION_ERROR",
          message: "El campo available debe ser true o false",
        });
        return;
      }

      const nextId =
        books.length === 0
          ? 1
          : Math.max(...books.map((book) => book.id)) + 1;

      const newBook: Book = {
        id: nextId,
        title: body.title.trim(),
        author: body.author.trim(),
        publicationYear: body.publicationYear,
        available: body.available,
      };

      books.push(newBook);

      sendJson(response, 201, { data: newBook });
      return;
    }

    // Actualizar parcialmente un libro.
    if (method === "PATCH" && bookId !== null) {
      if (bookId === -1) {
        sendJson(response, 400, {
          error: "VALIDATION_ERROR",
          message: "El bookId debe ser un número entero positivo",
        });
        return;
      }

      const book = books.find((item) => item.id === bookId);

      if (!book) {
        sendJson(response, 404, {
          error: "BOOK_NOT_FOUND",
          message: "No existe un libro con el identificador solicitado",
        });
        return;
      }

      const body = await readJsonBody(request);

      if (!isObject(body)) {
        sendJson(response, 400, {
          error: "VALIDATION_ERROR",
          message: "El body debe ser un objeto JSON",
        });
        return;
      }

      const keys = Object.keys(body);
      const allowedFields = ["title", "author", "publicationYear", "available"];

      if (keys.length === 0) {
        sendJson(response, 400, {
          error: "VALIDATION_ERROR",
          message: "Debe enviar por lo menos un campo para actualizar",
        });
        return;
      }

      if (keys.some((key) => !allowedFields.includes(key))) {
        sendJson(response, 400, {
          error: "VALIDATION_ERROR",
          message: "El body contiene campos que no se pueden modificar",
        });
        return;
      }

      if (body.title !== undefined) {
        if (typeof body.title !== "string" || body.title.trim() === "") {
          sendJson(response, 400, {
            error: "VALIDATION_ERROR",
            message: "title debe ser un texto no vacío",
          });
          return;
        }
        book.title = body.title.trim();
      }

      if (body.author !== undefined) {
        if (typeof body.author !== "string" || body.author.trim() === "") {
          sendJson(response, 400, {
            error: "VALIDATION_ERROR",
            message: "author debe ser un texto no vacío",
          });
          return;
        }
        book.author = body.author.trim();
      }

      if (body.publicationYear !== undefined) {
        if (
          typeof body.publicationYear !== "number" ||
          !Number.isInteger(body.publicationYear) ||
          body.publicationYear < 1450 ||
          body.publicationYear > CURRENT_YEAR
        ) {
          sendJson(response, 400, {
            error: "VALIDATION_ERROR",
            message: `publicationYear debe ser un entero entre 1450 y ${CURRENT_YEAR}`,
          });
          return;
        }
        book.publicationYear = body.publicationYear;
      }

      if (body.available !== undefined) {
        if (typeof body.available !== "boolean") {
          sendJson(response, 400, {
            error: "VALIDATION_ERROR",
            message: "available debe ser true o false",
          });
          return;
        }
        book.available = body.available;
      }

      sendJson(response, 200, { data: book });
      return;
    }

    // Eliminar un libro.
    if (method === "DELETE" && bookId !== null) {
      if (bookId === -1) {
        sendJson(response, 400, {
          error: "VALIDATION_ERROR",
          message: "El bookId debe ser un número entero positivo",
        });
        return;
      }

      const bookIndex = books.findIndex((item) => item.id === bookId);

      if (bookIndex === -1) {
        sendJson(response, 404, {
          error: "BOOK_NOT_FOUND",
          message: "No existe un libro con el identificador solicitado",
        });
        return;
      }

      books.splice(bookIndex, 1);
      response.writeHead(204);
      response.end();
      return;
    }

    sendJson(response, 404, {
      error: "ROUTE_NOT_FOUND",
      message: "La ruta solicitada no existe",
      method,
      path: pathname,
    });
  } catch (error: unknown) {
    if (error instanceof SyntaxError) {
      sendJson(response, 400, {
        error: "INVALID_JSON",
        message: "El body contiene un JSON inválido",
      });
      return;
    }

    console.error("Error inesperado:", error);
    sendJson(response, 500, {
      error: "INTERNAL_SERVER_ERROR",
      message: "Ocurrió un error interno",
    });
  }
});

server.listen(PORT, () => {
  console.log(`Servidor disponible en http://localhost:${PORT}`);
});
