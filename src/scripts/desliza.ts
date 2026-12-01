/**
 * «Desliza →» en celular: avanza el carrusel una tarjeta; al final, regresa al
 * inicio. El botón va junto al carrusel (.xa-carousel), dentro del mismo contenedor.
 * Lo usan la landing de Argoz (giros y «Todo incluido») y las subpáginas por
 * giro («Lo que le llega a tu cliente»).
 */
export function deslizar() {
  document.querySelectorAll<HTMLButtonElement>('[data-desliza]').forEach((boton) => {
    if (boton.dataset.listo) return;
    boton.dataset.listo = '1';
    const carrusel = boton.parentElement?.querySelector<HTMLElement>('.xa-carousel');
    if (!carrusel) return;
    boton.addEventListener('click', () => {
      const tarjeta = carrusel.firstElementChild as HTMLElement | null;
      const paso = (tarjeta?.offsetWidth ?? carrusel.clientWidth) + 12;
      const alFinal = carrusel.scrollLeft + carrusel.clientWidth >= carrusel.scrollWidth - 8;
      carrusel.scrollTo({ left: alFinal ? 0 : carrusel.scrollLeft + paso, behavior: 'smooth' });
    });
  });
}
