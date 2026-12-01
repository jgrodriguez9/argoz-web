import type { CollectionEntry } from 'astro:content';

export type Locale = 'es' | 'en';

export interface Seo {
  metaTitle: string;
  metaDescription: string;
  ogImage?: string;
}

export type Sitio = CollectionEntry<'sitio'>['data'];
export type Giro = CollectionEntry<'giros'>['data'];
export type Guia = CollectionEntry<'guias'>['data'];
export type Funcion = CollectionEntry<'funciones'>['data'];
export type GrupoFunciones = CollectionEntry<'grupos-funciones'>['data'];
