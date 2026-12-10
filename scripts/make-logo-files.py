#!/usr/bin/env python3
"""Writes every logo and graphic in every approved colour, as SVG and PNG, into public/assets/.

Source: brand/source/ (SVGs exported from the MBA Figma guide, background rectangles removed, red #F82B00).
Run once after the source changes:  python3 scripts/make-logo-files.py   (needs ImageMagick `convert` for PNGs)
The outputs are committed, so the site build never needs ImageMagick.
"""
import json, re, shutil, subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
brand = json.loads((ROOT / 'brand' / 'mba-brand.json').read_text())
hex_of = {c['id']: c['hex'] for c in brand['color']['palette']}
hex_of.update({c['id']: c['hex'] for c in brand['systems']['palette']})

SRC = ROOT / 'brand' / 'source'
OUT = ROOT / 'public' / 'assets'

def recolour(svg: str, colour: str) -> str:
    svg = re.sub(r'fill="(#[0-9A-Fa-f]{3,6}|black|white)"', f'fill="{colour}"', svg)
    return re.sub(r'stroke="(#[0-9A-Fa-f]{3,6}|black|white)"', f'stroke="{colour}"', svg)

def png(svg_path: Path, width: int = 2000):
    out = svg_path.with_suffix('.png')
    subprocess.run(['convert', '-background', 'none', '-density', '600', str(svg_path), '-resize', f'{width}x', '-strip', str(out)], check=True)

manifest = []
def emit(group: str, name: str, src: Path, colourway: str, width: int = 2000):
    d = OUT / group / colourway
    d.mkdir(parents=True, exist_ok=True)
    p = d / f'{name}.svg'
    p.write_text(recolour(src.read_text(), hex_of[colourway]))
    png(p, width)
    for ext in ('svg', 'png'):
        f = d / f'{name}.{ext}'
        manifest.append({'group': group, 'variant': name, 'colourway': colourway, 'format': ext, 'path': '/' + str(f.relative_to(ROOT / 'public')), 'bytes': f.stat().st_size})

for spec in brand['logo']['files']:
    for cw in spec['colourways']:
        emit('logos', spec['id'], SRC / 'logos' / f"{spec['id']}.svg", cw, spec.get('png_width', 2000))
for spec in brand['graphics']['files']:
    for cw in spec['colourways']:
        emit('graphics', spec['id'], SRC / 'graphics' / f"{spec['id']}.svg", cw, 1600)
for cw in brand['systems']['logo_colourways']:
    emit('systems', 'systems-logo', SRC / 'systems' / 'systems-logo.svg', cw, 2000)
for ill in brand['systems']['illustrations']:
    dst = OUT / 'systems' / f"{ill['id']}.svg"
    shutil.copyfile(SRC / 'systems' / f"{ill['id']}.svg", dst)
    png(dst, 1400)

(ROOT / 'brand' / 'generated-logo-files.json').write_text(json.dumps(manifest, indent=2) + '\n')
print(f'{len(manifest)} logo and graphic files written')
