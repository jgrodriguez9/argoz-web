/**
 * Esquemas del contenido de Argoz. Todo el texto del sitio que se repite por giro,
 * por función o por idioma vive en src/content como JSON o Markdown, y aquí se
 * valida su forma. Cada colección equivale a un tipo de contenido de un CMS:
 * si algún día se mueve a uno, basta con cambiar el `loader` de la colección y
 * las páginas no cambian.
 *
 * Los archivos van en una carpeta por idioma (es/, en/), así que el id de cada
 * entrada es `<idioma>/<clave>`: `es/restaurante`, `en/agenda`.
 */
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const porIdioma = (carpeta: string, patron = '**/*.json') =>
  glob({ base: `./src/content/${carpeta}`, pattern: patron, generateId: ({ entry }) => entry.replace(/\.(json|md)$/, '') });

const seo = z.object({
  metaTitle: z.string(),
  metaDescription: z.string(),
  ogImage: z.string().optional(),
});
const imagen = z.object({ src: z.string(), alt: z.string() });
const tituloTexto = z.object({ titulo: z.string(), texto: z.string() });
const estado = z.enum(['pronto', 'personalizado']);
/** Un punto de una lista; lo que todavía no está en la app lleva `pronto: true`. */
const punto = z.union([z.string(), z.object({ texto: z.string(), pronto: z.literal(true) })]);

/** Página de un giro: /giros/<slug>/ y /en/industries/<slug>/. */
const giros = defineCollection({
  loader: porIdioma('giros'),
  schema: z.object({
    clave: z.string(),
    orden: z.number(),
    slug: z.string(),
    nombreMenu: z.string(),
    seo,
    nombre: z.string(),
    /** Cómo se dice en singular en frases como «tu salón o spa». */
    singular: z.string().optional(),
    titulo: z.string(),
    intro: z.string(),
    /** Texto que ya va escrito al abrir WhatsApp desde la página. */
    whatsapp: z.string(),
    chat: z.object({
      negocio: z.string(),
      iniciales: z.string(),
      quien: z.string(),
      mensajes: z.array(
        z.object({
          de: z.enum(['cliente', 'ia', 'aviso', 'dia']),
          texto: z.string(),
          hora: z.string().optional(),
          botones: z.array(z.string()).optional(),
        }),
      ),
    }),
    dolores: z.array(z.object({ etiqueta: z.string(), titulo: z.string(), texto: z.string() })),
    funciones: z.array(z.object({ pill: z.string(), titulo: z.string(), texto: z.string(), puntos: z.array(punto), captura: imagen })),
    automaticos: z.object({
      titulo: z.string(),
      intro: z.string(),
      lista: z.array(
        z.object({
          cuando: z.string(),
          titulo: z.string(),
          texto: z.string(),
          botones: z.array(z.string()).optional(),
          pronto: z.literal(true).optional(),
        }),
      ),
    }),
    preguntas: z.array(z.object({ p: z.string(), r: z.string() })),
    cierre: tituloTexto,
  }),
});

/** «Ya viene listo» y la guía de primeros pasos de cada giro. */
const guias = defineCollection({
  loader: porIdioma('guias'),
  schema: z.object({
    clave: z.string(),
    listo: z.object({
      titulo: z.string(),
      intro: z.string(),
      viene: z.array(z.string()),
      haces: z.array(z.string()),
      tiempo: z.string(),
    }),
    guia: z.object({
      seo,
      titulo: z.string(),
      intro: z.string(),
      pasos: z.array(z.object({ titulo: z.string(), texto: z.string(), puntos: z.array(z.string()).optional(), captura: imagen.optional() })),
      cuenta: z.array(tituloTexto),
      cierre: tituloTexto,
    }),
  }),
});

/** Los tres grupos del menú de funciones: Atiende, Organiza, Crece. */
const gruposFunciones = defineCollection({
  loader: porIdioma('grupos-funciones'),
  schema: z.object({ id: z.string(), orden: z.number(), titulo: z.string(), sub: z.string() }),
});

/** Una función: su tarjeta en el inicio, su renglón en el menú y su página propia. */
const funciones = defineCollection({
  loader: porIdioma('funciones'),
  schema: z.object({
    id: z.string(),
    orden: z.number(),
    grupo: z.string(),
    slug: z.string(),
    /** Trazo SVG de 24×24 (stroke, sin relleno). */
    icono: z.string(),
    estado: estado.optional(),
    nombre: z.string(),
    corto: z.string(),
    largo: z.string(),
    /** Sección del inicio donde se ve la función con más detalle. */
    anclaInicio: z.string().optional(),
    anclaTexto: z.string().optional(),
    seo,
    titular: z.string(),
    beneficios: z.array(tituloTexto),
    incluye: z.array(z.string()),
    captura: imagen,
    /** Claves de los giros donde más se usa. */
    giros: z.array(z.string()),
  }),
});

/** Páginas legales en Markdown. */
const legal = defineCollection({
  loader: porIdioma('legal', '**/*.md'),
  schema: z.object({
    clave: z.enum(['privacidad', 'terminos', 'eliminar-datos']),
    titulo: z.string(),
    intro: z.string(),
    actualizado: z.coerce.date(),
  }),
});

const enlace = z.object({ label: z.string(), href: z.string() });

/** Datos generales del sitio (un registro por idioma): menú, pie, contacto, textos fijos. */
const sitio = defineCollection({
  loader: porIdioma('sitio'),
  schema: z.object({
    nombre: z.string(),
    lema: z.string(),
    descripcion: z.string(),
    seoInicio: seo,
    enlaces: z.object({ app: z.string(), registro: z.string(), entrar: z.string(), whatsapp: z.string() }),
    contacto: z.object({ email: z.string(), whatsapp: z.string() }),
    plan: z.object({ costoMesConIva: z.number() }),
    nav: z.array(z.object({ label: z.string(), ancla: z.string() })),
    menu: z.record(z.string(), z.string()),
    todoIncluido: z.record(z.string(), z.string()),
    estados: z.object({ pronto: z.string(), personalizado: z.string() }),
    footer: z.object({
      producto: z.string(),
      funciones: z.string(),
      giros: z.string(),
      contacto: z.string(),
      cuenta: z.string(),
      legal: z.string(),
      copy: z.string(),
      enlacesProducto: z.array(z.object({ label: z.string(), ancla: z.string() })),
      enlacesLegal: z.array(enlace),
    }),
    cookies: z.object({ texto: z.string(), aceptar: z.string(), rechazar: z.string(), mas: enlace }),
    a11y: z.object({ saltar: z.string(), abrirMenu: z.string(), cerrarMenu: z.string(), navPrincipal: z.string(), cambiarIdioma: z.string() }),
    gtmId: z.string().nullable(),
  }),
});

export const collections = { giros, guias, 'grupos-funciones': gruposFunciones, funciones, legal, sitio };
