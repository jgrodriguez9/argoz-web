/**
 * Panel de «Funciones» en el menú (components/MenuFunciones.astro).
 *  - Computadora: abre al pasar el cursor (con un respiro al salir) o con la flecha;
 *    se cierra con Escape, al hacer clic fuera o al elegir un enlace.
 *  - Celular (≤1180 px): «Funciones» abre el panel encima del menú; «‹ Menú» regresa;
 *    los grupos se abren de uno en uno.
 * Medición (GA4 por Google Tag Manager, solo si la persona aceptó cookies):
 *  - menu_funciones_abrir: cada vez que se abre, con la página.
 *  - menu_funciones_clic: al elegir una opción, con su destino y su texto.
 */
import type { PageCtx } from './lifecycle';

const MOVIL = window.matchMedia('(max-width: 1180px)');
const PUNTERO = window.matchMedia('(hover: hover) and (pointer: fine)');

export function menuFunciones({ signal, cleanup }: PageCtx) {
  const item = document.querySelector<HTMLElement>('[data-xm]');
  const toggle = item?.querySelector<HTMLButtonElement>('[data-xm-toggle]');
  const panel = item?.querySelector<HTMLElement>('[data-xm-panel]');
  const header = document.querySelector<HTMLElement>('[data-header]');
  if (!item || !toggle || !panel) return;

  let timer: number | undefined;
  const abierto = () => item.classList.contains('is-open');

  /** El dataLayer solo existe si la persona aceptó cookies (ver CookieBanner.astro). */
  function medir(evento: string, datos: Record<string, string> = {}) {
    (window as unknown as { dataLayer?: unknown[] }).dataLayer?.push({
      event: evento,
      page_path: location.pathname,
      ...datos,
    });
  }

  function colocar() {
    if (MOVIL.matches || !header) return panel!.style.removeProperty('--xm-top');
    panel!.style.setProperty('--xm-top', `${Math.round(header.getBoundingClientRect().bottom)}px`);
  }

  function abrir(open: boolean, foco = false) {
    clearTimeout(timer);
    if (open && !abierto()) medir('menu_funciones_abrir');
    if (open) colocar();
    item!.classList.toggle('is-open', open);
    toggle!.setAttribute('aria-expanded', String(open));
    if (open && foco && MOVIL.matches) panel!.querySelector<HTMLElement>('[data-xm-atras]')?.focus();
  }

  toggle.addEventListener('click', () => abrir(!abierto(), true), { signal });
  panel.querySelector('[data-xm-atras]')?.addEventListener(
    'click',
    () => {
      abrir(false);
      toggle.focus();
    },
    { signal },
  );

  // Cursor: abre al entrar; al salir espera un poco para poder cruzar hasta el panel.
  item.addEventListener(
    'mouseenter',
    () => {
      if (PUNTERO.matches && !MOVIL.matches) abrir(true);
    },
    { signal },
  );
  item.addEventListener(
    'mouseleave',
    () => {
      if (!PUNTERO.matches || MOVIL.matches) return;
      clearTimeout(timer);
      timer = window.setTimeout(() => abrir(false), 220);
    },
    { signal },
  );

  // Grupos (solo se ven como acordeón en celular).
  const grupos = [...panel.querySelectorAll<HTMLElement>('[data-xm-grupo]')];
  grupos.forEach((g) => {
    g.querySelector('[data-xm-grupo-btn]')?.addEventListener(
      'click',
      () => {
        const abre = !g.classList.contains('is-open');
        grupos.forEach((o) => {
          const on = o === g && abre;
          o.classList.toggle('is-open', on);
          o.querySelector('[data-xm-grupo-btn]')?.setAttribute('aria-expanded', String(on));
        });
      },
      { signal },
    );
  });

  // Elegir un enlace, Escape o clic fuera: se cierra.
  panel.addEventListener(
    'click',
    (e) => {
      const enlace = (e.target as HTMLElement).closest('a');
      if (!enlace) return;
      medir('menu_funciones_clic', {
        link_url: enlace.getAttribute('href') ?? '',
        link_text: (enlace.getAttribute('aria-label') || enlace.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 100),
      });
      abrir(false);
    },
    { signal },
  );
  addEventListener(
    'keydown',
    (e) => {
      if (e.key !== 'Escape' || !abierto()) return;
      abrir(false);
      if (!MOVIL.matches) toggle.focus();
    },
    { signal },
  );
  document.addEventListener(
    'click',
    (e) => {
      if (abierto() && !MOVIL.matches && !item.contains(e.target as Node)) abrir(false);
    },
    { signal },
  );
  // Al salir el foco del panel con el teclado (computadora), se cierra.
  item.addEventListener(
    'focusout',
    (e) => {
      if (!MOVIL.matches && !item.contains(e.relatedTarget as Node | null)) abrir(false);
    },
    { signal },
  );
  // Al cerrar el menú del celular, el panel también se cierra.
  document.querySelector('[data-menu-toggle]')?.addEventListener('click', () => abrir(false), { signal });
  addEventListener('scroll', () => abierto() && colocar(), { passive: true, signal });
  MOVIL.addEventListener('change', () => abrir(false), { signal });
  cleanup(() => clearTimeout(timer));
}
