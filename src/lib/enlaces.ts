/**
 * Enlaces fijos (la app y WhatsApp) para los componentes que no reciben `sitio`.
 * Salen de src/content/sitio/es.json; son los mismos en los dos idiomas.
 */
import sitio from '@/content/sitio/es.json';

export const APP_URL = sitio.enlaces.app;
export const REGISTRO_URL = sitio.enlaces.registro;
export const ENTRAR_URL = sitio.enlaces.entrar;
export const WHATSAPP_URL = sitio.enlaces.whatsapp;
