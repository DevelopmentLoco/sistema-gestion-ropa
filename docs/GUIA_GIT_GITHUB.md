# Guía Git y GitHub

El proyecto se inicializa con un repositorio Git local y commits separados por etapas de trabajo.

## Verificar el historial

```bash
git status
git log --oneline --decorate
```

## Crear el repositorio remoto

1. En GitHub, crea un repositorio vacío llamado `RENOVA-NodeJS-COMPLETO`.
2. No marques las opciones para crear README, licencia ni `.gitignore` porque ya existen en el proyecto.
3. Copia la URL SSH o HTTPS del repositorio.
4. Desde la carpeta del proyecto, ejecuta:

```bash
git remote add origin URL_DEL_REPOSITORIO
git branch -M main
git push -u origin main
```

5. Copia la URL del repositorio en `ENLACE_REPOSITORIO.txt`.

## Antes de subir

```bash
git status
```

Confirma que `.env` y `node_modules/` no aparezcan como archivos por subir. El archivo `.env.example` sí debe estar versionado.
