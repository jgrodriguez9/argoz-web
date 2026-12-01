# argoz-web

Sitio de **Argoz** (argoz.app). Astro estático, ES / EN, sin CMS: el contenido vive en `src/content` con esquemas.
Parte de la landing `/xolo-app` de xolo-web, con otra marca y otras rutas.

## Desarrollo

```bash
nvm use            # Node 22
npm install
npm run dev        # http://localhost:4321  ·  /en/ para inglés
npm run build      # genera dist/ (HTML estático)
npm run check      # verificación de tipos y de contenido
```

## Páginas

| ES | EN |
|---|---|
| `/` | `/en/` |
| `/funciones/<funcion>/` (14) | `/en/features/<feature>/` |
| `/giros/<giro>/` (13) | `/en/industries/<industry>/` |
| `/giros/<giro>/guia/` | `/en/industries/<industry>/guide/` |
| `/aviso-de-privacidad/`, `/terminos/`, `/eliminar-datos/` | solo en español por ahora |

## Contenido (`src/content`)

Una carpeta por colección y, dentro, una por idioma (`es/`, `en/`). Los esquemas están en `src/content.config.ts`;
si falta un campo o sobra uno mal escrito, `npm run build` falla y dice cuál.

| Colección | Qué es |
|---|---|
| `sitio` | Datos generales: menú, pie, contacto, enlaces a la app, cookies |
| `funciones` | Una por función: renglón del menú, tarjeta del inicio y su página |
| `grupos-funciones` | Atiende, Organiza, Crece |
| `giros` | Página de cada giro |
| `guias` | «Ya viene listo» y guía de primeros pasos de cada giro |
| `legal` | Aviso de privacidad, términos y eliminación de datos (Markdown) |

Las páginas leen todo por `src/lib/contenido.ts`. Para pasar a un CMS se cambia el `loader` de cada colección
en `content.config.ts`; las páginas no cambian.

**Todavía no está en colecciones:** el cuerpo del inicio (`src/components/landing/CuerpoEs.astro` y `CuerpoEn.astro`)
y los textos fijos de las páginas de giro, guía y función (el bloque `t` de cada componente).

## Pendientes de marca (todo es provisional)

- **Logotipo y favicon:** `src/assets/svg/logo-argoz.svg`, `public/favicon.svg` (+ `.png` y `apple-touch-icon.png`).
- **Imágenes:** todo `public/placeholders/` se genera con `python3 tools/placeholders.py`. Para poner la real,
  se guarda con el mismo nombre o se cambia la ruta en el contenido.
- **Contacto:** WhatsApp `+52 000 000 0000` y `hola@argoz.app` en `src/content/sitio/*.json` y en los legales.
- **Legales:** dicen `[RAZÓN SOCIAL]` donde va el responsable; falta la versión en inglés.
- **App:** los botones apuntan a `https://app.argoz.app` (aún no existe).

## Buscadores

Mientras `PUBLIC_INDEXAR` no valga `si`, todas las páginas llevan `noindex` y `robots.txt` bloquea todo.
Ver `.env.example`.
