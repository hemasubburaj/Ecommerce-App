#!/usr/bin/env python3
"""Apply Royal Azure palette to the entire MERN ecommerce project."""

import glob
import os
import re
import sys

if not os.path.isdir('client/src'):
    sys.exit('ERROR: Run inside premium-ecommerce-mern project root.')

T = 'client/tailwind.config.js'

if not os.path.isfile(T):
    sys.exit('ERROR: tailwind.config.js not found.')

with open(T, encoding='utf-8') as file:
    config = file.read()

if 'masala:' not in config and 'azure:' not in config:
    sys.exit('ERROR: Run apply-palette.py first.')

HEX = {
    '#392418': '#0038A8',
    '#151613': '#00050F',
    '#21221B': '#001642',
    '#5B5348': '#0049DB',
    '#A69A8C': '#4281FF',
    '#E0D7CC': '#DCE8FF',
    '#F2E9E0': '#F3F7FF',
    '#D8CEC1': '#C9D8F6',
    '#FCFAF7': '#FBFDFF',
    '#F7F1EA': '#EEF4FF',
    '#E6DED3': '#DCE6FA',
    '#4A2F1E': '#1A5BE8',
    '#2B2A22': '#002775',
    '#BDB2A4': '#6A9BFF',
}

RGB = {
    (57, 36, 24): '0, 56, 168',
    (21, 22, 19): '0, 5, 15',
    (166, 154, 140): '66, 129, 255',
    (224, 215, 204): '220, 232, 255',
}

files = [
    f for f in glob.glob('client/src/**/*', recursive=True)
    if f.endswith(('.jsx', '.js', '.css'))
] + ['client/index.html', T]

changed = 0

for f in files:
    if not os.path.isfile(f):
        continue

    with open(f, encoding='utf-8') as file:
        s = file.read()

    original = s

    for old, new in HEX.items():
        s = re.sub(re.escape(old), new, s, flags=re.I)

    def replace_rgba(m):
        key = (int(m[1]), int(m[2]), int(m[3]))
        if key in RGB:
            return 'rgba(' + RGB[key] + ','
        return m[0]

    s = re.sub(
        r'rgba\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,',
        replace_rgba,
        s
    )

    if f.endswith(('.jsx', '.css')):
        s = re.sub(r'\bstone-(\d+)', r'slate-\1', s)

    if s != original:
        with open(f, 'w', encoding='utf-8') as file:
            file.write(s)
        changed += 1

print('Updated colours in', changed, 'file(s)')

if 'azure:' not in config:
    azure = (
        "azure: { "
        "950: '#00050F', "
        "900: '#001642', "
        "800: '#002775', "
        "700: '#0038A8', "
        "600: '#0049DB', "
        "500: '#0F5FFF', "
        "400: '#4281FF' "
        "}, masala:"
    )

    config = config.replace('masala:', azure, 1)

    with open(T, 'w', encoding='utf-8') as file:
        file.write(config)

    print('Azure Tailwind scale added.')

for name, c1, c2 in (
    ('b1', '#00050F', '#0038A8'),
    ('b2', '#001642', '#4281FF')
):
    f = 'server/uploads/seed/%s.svg' % name

    if os.path.exists(f):
        svg = (
            '<svg xmlns="http://www.w3.org/2000/svg" '
            'viewBox="0 0 1600 600">'
            '<defs><linearGradient id="g" x1="0" y1="0" '
            'x2="1" y2="0">'
            '<stop offset="0" stop-color="%s"/>'
            '<stop offset="1" stop-color="%s"/>'
            '</linearGradient></defs>'
            '<rect width="1600" height="600" fill="url(#g)"/>'
            '<circle cx="1280" cy="300" r="240" '
            'fill="#DCE8FF" opacity=".14"/>'
            '<circle cx="1280" cy="300" r="150" '
            'fill="#DCE8FF" opacity=".2"/>'
            '</svg>'
        ) % (c1, c2)

        with open(f, 'w', encoding='utf-8') as file:
            file.write(svg)

        print('Updated demo banner:', f)

print('\nDone! Royal Azure palette applied.')
print('Restart client and hard refresh: Cmd + Shift + R')
