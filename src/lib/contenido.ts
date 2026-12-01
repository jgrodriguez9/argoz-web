/**
 * Acceso al contenido de src/content. Las páginas y componentes piden aquí lo que
 * necesitan; nadie más lee las colecciones. Si el contenido se mueve a un CMS,
 * este archivo y src/content.config.ts son los únicos que cambian.
 */
import { getCollection, getEntry } from 'astro:content';
import { rutaFuncion, rutaGiro, rutaGuia } from './i18n';
import type { Funcion, Giro, GrupoFunciones, Guia, Locale, Sitio } from './tipos';

const de = (locale: Locale) => (e: { id: string }) => e.id.startsWith(`${locale}/`);
const porOrden = (a: { orden: number }, b: { orden: number }) => a.orden - b.orden;

export async function getSitio(locale: Locale): Promise<Sitio> {
  const e = await getEntry('sitio', locale);
  if (!e) throw new Error(`Falta src/content/sitio/${locale}.json`);
  return e.data;
}

export async function getGiros(locale: Locale): Promise<Giro[]> {
  return (await getCollection('giros', de(locale))).map((e) => e.data).sort(porOrden);
}

export async function getGiro(clave: string, locale: Locale): Promise<Giro> {
  const e = await getEntry('giros', `${locale}/${clave}`);
  if (!e) throw new Error(`Falta el giro ${locale}/${clave}`);
  return e.data;
}

export async function getGuia(clave: string, locale: Locale): Promise<Guia> {
  const e = await getEntry('guias', `${locale}/${clave}`);
  if (!e) throw new Error(`Falta la guía ${locale}/${clave}`);
  return e.data;
}

export async function getFunciones(locale: Locale): Promise<Funcion[]> {
  return (await getCollection('funciones', de(locale))).map((e) => e.data).sort(porOrden);
}

export async function getFuncion(id: string, locale: Locale): Promise<Funcion> {
  const e = await getEntry('funciones', `${locale}/${id}`);
  if (!e) throw new Error(`Falta la función ${locale}/${id}`);
  return e.data;
}

export interface GrupoConFunciones extends GrupoFunciones {
  funciones: Funcion[];
}

/** Los grupos del menú (Atiende, Organiza, Crece), cada uno con sus funciones en orden. */
export async function getGruposFunciones(locale: Locale): Promise<GrupoConFunciones[]> {
  const [grupos, funciones] = await Promise.all([getCollection('grupos-funciones', de(locale)), getFunciones(locale)]);
  return grupos
    .map((g) => ({ ...g.data, funciones: funciones.filter((f) => f.grupo === g.data.id) }))
    .sort(porOrden);
}

/** La misma página en cada idioma, para el selector de idioma y los hreflang. */
export async function alternatesGiro(clave: string): Promise<Record<Locale, string>> {
  const [es, en] = await Promise.all([getGiro(clave, 'es'), getGiro(clave, 'en')]);
  return { es: rutaGiro(es.slug, 'es'), en: rutaGiro(en.slug, 'en') };
}

export async function alternatesGuia(clave: string): Promise<Record<Locale, string>> {
  const [es, en] = await Promise.all([getGiro(clave, 'es'), getGiro(clave, 'en')]);
  return { es: rutaGuia(es.slug, 'es'), en: rutaGuia(en.slug, 'en') };
}

export async function alternatesFuncion(id: string): Promise<Record<Locale, string>> {
  const [es, en] = await Promise.all([getFuncion(id, 'es'), getFuncion(id, 'en')]);
  return { es: rutaFuncion(es.slug, 'es'), en: rutaFuncion(en.slug, 'en') };
}
