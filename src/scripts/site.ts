/**
 * Interacciones del sitio (sin dependencias).
 *  - Menú móvil y panel de funciones del encabezado.
 *  - Sección activa en el menú (solo en el inicio).
 *  - Revelado suave de bloques al entrar en pantalla (.reveal).
 *
 * Todo se inicializa en cada navegación (ver lifecycle.ts).
 */
import { onPage } from './lifecycle';
import { menuFunciones } from './menu-funciones';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

onPage(({ signal, cleanup }) => {
  document.documentElement.classList.remove('no-js');

  /* ---------- Menú móvil ---------- */
  const header = document.querySelector<HTMLElement>('[data-header]');
  const toggle = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
  const nav = document.querySelector<HTMLElement>('[data-nav]');
  function setMenu(open: boolean) {
    if (!toggle || !nav) return;
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
    const label = toggle.querySelector('[data-menu-label]');
    if (label) label.textContent = open ? toggle.dataset.closeLabel! : toggle.dataset.openLabel!;
    header?.classList.toggle('menu-open', open);
  }
  toggle?.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'), { signal });
  nav?.addEventListener(
    'click',
    (e) => {
      if ((e.target as HTMLElement).closest('a')) setMenu(false);
    },
    { signal },
  );
  addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Escape') setMenu(false);
    },
    { signal },
  );
  cleanup(() => (document.body.style.overflow = ''));

  /* Panel de funciones del menú */
  menuFunciones({ signal, cleanup });

  /* ---------- Sección activa → extrabold en el menú ---------- */
  const links = new Map<string, HTMLElement>();
  document.querySelectorAll<HTMLElement>('[data-anchor]').forEach((a) => links.set(a.dataset.anchor!, a));
  const sections = [...links.keys()].map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
  if (sections.length) {
    const visible = new Map<string, number>();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => visible.set(en.target.id, en.isIntersecting ? en.intersectionRatio : 0));
        let best = '';
        let max = 0;
        sections.forEach((s) => {
          const r = visible.get(s.id) ?? 0;
          if (r > max) {
            max = r;
            best = s.id;
          }
        });
        links.forEach((a, id) => a.classList.toggle('is-active', id === best && max > 0));
      },
      { rootMargin: '-45% 0px -45% 0px', threshold: [0, 0.01, 0.5, 1] },
    );
    sections.forEach((s) => io.observe(s));
    cleanup(() => io.disconnect());
  }

  /* ---------- Revelado al entrar en pantalla ---------- */
  const reveals = [...document.querySelectorAll<HTMLElement>('.reveal')];
  if (reveals.length) {
    if (reduceMotion || !('IntersectionObserver' in window)) reveals.forEach((el) => el.classList.add('is-in'));
    else {
      const io = new IntersectionObserver(
        (entries) =>
          entries.forEach((en) => {
            if (!en.isIntersecting) return;
            en.target.classList.add('is-in');
            io.unobserve(en.target);
          }),
        { rootMargin: '0px 0px -10% 0px' },
      );
      reveals.forEach((el) => io.observe(el));
      cleanup(() => io.disconnect());
    }
  }
});
