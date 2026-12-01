#!/usr/bin/env python3
"""
Genera las imágenes provisionales de public/placeholders/ a partir de las imágenes
que pide el contenido (campo `captura` de src/content) y de las del inicio.
Cuando exista la imagen real, se guarda con el mismo nombre (o se cambia la ruta en
el contenido) y se borra el provisional.

    python3 tools/placeholders.py
"""
import json, pathlib, html, textwrap

RAIZ = pathlib.Path(__file__).resolve().parent.parent
OUT = RAIZ / 'public' / 'placeholders'

INICIO = {
    'pantalla-hoy': ('Pantalla «Hoy»', 1600, 1000),
    'pantalla-conversaciones': ('Pantalla «Conversaciones»', 1600, 1000),
    'pantalla-agenda': ('Pantalla «Agenda»', 1600, 1000),
    'estadisticas': ('Pantalla «Estadísticas»', 1600, 1000),
    'pantalla-hoy-cel': ('«Hoy» en celular', 1000, 1000),
    'pantalla-conversaciones-cel': ('«Conversaciones» en celular', 1000, 1000),
    'pantalla-agenda-cel': ('«Agenda» en celular', 1000, 1000),
    'estadisticas-cel': ('«Estadísticas» en celular', 1000, 1000),
    'chat-ia-2': ('Chat con respuestas del asistente', 640, 945),
}


def svg(titulo: str, detalle: str, w: int, h: int) -> str:
    u = min(w, h) / 100  # unidad relativa
    cx, cy = w / 2, h / 2
    lineas = textwrap.wrap(titulo, width=max(14, int(w / (u * 4.2))))[:3]
    fs = u * 5.2
    y0 = cy + u * 12
    textos = ''.join(
        f'<text x="{cx:.0f}" y="{y0 + i * fs * 1.2:.0f}" text-anchor="middle" font-family="Barlow, Poppins, system-ui, sans-serif" font-weight="600" font-size="{fs:.0f}" fill="#2e5076">{html.escape(l)}</text>'
        for i, l in enumerate(lineas)
    )
    yd = y0 + len(lineas) * fs * 1.2 + u * 2
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" role="img">'
        f'<title>{html.escape(detalle)}</title>'
        f'<rect width="{w}" height="{h}" fill="#cee8ef"/>'
        f'<rect x="{u*4:.0f}" y="{u*4:.0f}" width="{w-u*8:.0f}" height="{h-u*8:.0f}" rx="{u*5:.0f}" fill="none" stroke="#2e5076" stroke-opacity=".35" stroke-width="{u*.6:.1f}" stroke-dasharray="{u*2.4:.0f} {u*2.4:.0f}"/>'
        f'<g transform="translate({cx - u*11:.0f} {cy - u*18:.0f}) scale({u*22/24:.2f})" fill="none" stroke="#2e5076" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">'
        '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="M4 18l5-5 3.5 3.5L16 13l4 4"/></g>'
        f'{textos}'
        f'<text x="{cx:.0f}" y="{yd:.0f}" text-anchor="middle" font-family="Barlow, Poppins, system-ui, sans-serif" font-weight="500" font-size="{u*3.2:.0f}" letter-spacing="{u*.5:.1f}" fill="#cb3561">IMAGEN PROVISIONAL</text>'
        '</svg>\n'
    )


def main():
    n = 0
    vistos = {}
    for archivo in sorted((RAIZ / 'src' / 'content').rglob('*.json')):
        if '/es/' not in archivo.as_posix():
            continue

        def recorre(o):
            if isinstance(o, dict):
                if isinstance(o.get('src'), str) and o['src'].startswith('/placeholders/'):
                    vistos[o['src']] = o.get('alt', '')
                for v in o.values():
                    recorre(v)
            elif isinstance(o, list):
                for v in o:
                    recorre(v)

        recorre(json.loads(archivo.read_text()))
    for src, alt in vistos.items():
        destino = RAIZ / 'public' / src.lstrip('/')
        nombre = destino.stem.replace('-', ' · ', 1) if '/giros/' in src else alt.split(': ', 1)[-1]
        w, h = (780, 1688) if '/giros/' in src else (1600, 1000)
        destino.parent.mkdir(parents=True, exist_ok=True)
        destino.write_text(svg(nombre.capitalize() if '/giros/' in src else nombre, alt, w, h))
        n += 1
    (OUT / 'inicio').mkdir(parents=True, exist_ok=True)
    for nombre, (titulo, w, h) in INICIO.items():
        (OUT / 'inicio' / f'{nombre}.svg').write_text(svg(titulo, titulo, w, h))
        n += 1
    print(f'{n} imágenes provisionales en {OUT.relative_to(RAIZ)}')


if __name__ == '__main__':
    main()
