"""Vygeneruje src/styles/sds-tokens.css z exportu premenných SDS (design-tokens/sds-figma-variables.json).

Použitie: python3 scripts/generate-sds-tokens.py design-tokens/sds-figma-variables.json src/styles/sds-tokens.css
"""
import json, re, sys
d = json.load(open(sys.argv[1]))
slug = lambda s: re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')
rem = lambda px: '0' if px == 0 else ('9999px' if px == 9999 else f'{px/16:g}rem')
light, dark, size, typo, fx = [], [], [], [], []
for k, (l, dk) in d['Color']['vars'].items():
    n = '--sds-color-' + slug(k)
    light.append(f'  {n}: {l};'); dark.append(f'  {n}: {dk};')
for k, v in d['Size']['vars'].items():
    n = '--sds-size-' + slug(k)
    size.append(f'  {n}: {v}px;' if k.startswith('Stroke') else f'  {n}: {rem(v)};')
for k, v in d['Typography']['vars'].items():
    n = '--sds-typography-' + slug(k)
    typo.append(f'  {n}: {v};' if 'Weight' in k else f'  {n}: {rem(v)};')
for k, v in d.get('Effects', {}).get('vars', {}).items():
    fx.append(f'  --sds-effects-{slug(k)}: {v};')
out = ['/*', ' * Tokeny Simple Design System (SDS).', ' * Hodnoty sú vygenerované z premenných SDS vo Figma súbore prototypu', ' * (kolekcie Color – módy SDS Light / SDS Dark, Size, Typography a efektové štýly Drop Shadow).', ' * Neupravovať ručne – v komponentoch používať len tieto premenné.', ' */', '', ':root {',
       '  --sds-typography-font-family: "Inter", system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;']
out += light + size + typo + fx + ['  color-scheme: light;', '}', '', ':root[data-theme="dark"] {'] + dark + ['  color-scheme: dark;', '}', '']
open(sys.argv[2], 'w').write('\n'.join(out))
