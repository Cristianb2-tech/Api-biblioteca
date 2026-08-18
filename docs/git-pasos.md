# Pasos sugeridos para Git

La actividad pide un historial progresivo. No se incluye un historial Git prefabricado: estos commits deben hacerse durante el trabajo real en el repositorio.

Ejemplo de secuencia solicitada por la guía:

```bash
git init -b main
git add package.json package-lock.json tsconfig.json .gitignore README.md
git commit -m "chore: initialize Node and TypeScript project"

git add src/server.ts
git commit -m "feat: add base HTTP server and health endpoint"
```

Después, trabajar cada funcionalidad en una rama separada:

```text
feature/read-books
feature/book-detail
feature/create-book
feature/update-book
feature/delete-book
docs/project-guide
```

Antes de cada integración se recomienda ejecutar:

```bash
npm run check
git status
git diff
```
