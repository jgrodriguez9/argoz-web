/**
 * Ciclo de vida de página con navegación tipo SPA (Astro ClientRouter).
 *
 * Los módulos se ejecutan una sola vez, pero el <body> se reemplaza en cada
 * navegación. `onPage` corre `init` en cada `astro:page-load` (incluida la carga
 * inicial) y deshace todo en `astro:before-swap`: los listeners registrados con
 * `signal` se quitan solos y `cleanup` recoge observers, intervalos, etc.
 */
export interface PageCtx {
  signal: AbortSignal;
  cleanup: (fn: () => void) => void;
}

export function onPage(init: (ctx: PageCtx) => void) {
  let ac: AbortController | null = null;
  let fns: (() => void)[] = [];
  const teardown = () => {
    ac?.abort();
    fns.forEach((fn) => fn());
    fns = [];
    ac = null;
  };
  document.addEventListener('astro:page-load', () => {
    teardown();
    ac = new AbortController();
    init({ signal: ac.signal, cleanup: (fn) => fns.push(fn) });
  });
  document.addEventListener('astro:before-swap', teardown);
}
