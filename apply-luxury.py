#!/usr/bin/env python3
"""Run from project root: python3 apply-luxury.py
Luxury refinement pass - styling only.
"""
import glob, os, re, sys

if not os.path.isdir('client/src'):
    sys.exit('Run this inside the premium-ecommerce-mern folder (it must contain client/).')

T = 'client/tailwind.config.js'
if not os.path.isfile(T):
    sys.exit('Missing client/tailwind.config.js')

if 'masala:' not in open(T, encoding='utf-8').read():
    sys.exit('Run apply-palette.py and apply-wine.py first.')

def rd(p):
    return open(p, encoding='utf-8').read()

def wr(p, s):
    with open(p, 'w', encoding='utf-8') as f:
        f.write(s)

skipped = []

def soft(p, old, new, marker):
    if not os.path.exists(p):
        skipped.append(p)
        return
    s = rd(p)
    if marker in s:
        return
    if old not in s:
        skipped.append(f'{p}: {old[:60]!r}')
        return
    wr(p, s.replace(old, new, 1))

# 1. Palette
HEX = {
    '#C9A24D': '#C8A96A',
    '#F1E4CC': '#F3E9D6',
    '#F8F1E6': '#FAF5EC',
    '#F4EADB': '#EFE4D3',
    '#E3D2B2': '#E4D6BE',
    '#FFFDF8': '#FFFEFB',
    '#8C5A1E': '#7E5A2B',
    '#E0C27A': '#DCC48E',
    '#E9DBC0': '#EADFCB'
}
RGB = {
    (201, 162, 77): '200, 169, 106',
    (241, 228, 204): '243, 233, 214'
}

n = 0
files = [
    x for x in glob.glob('client/src/**/*', recursive=True)
    if x.endswith(('.jsx', '.js', '.css'))
] + ['client/index.html', T]

for f in files:
    if not os.path.isfile(f):
        continue
    s = rd(f)
    original = s

    for a, b in HEX.items():
        s = re.sub(re.escape(a), b, s, flags=re.I)

    def replace_rgb(m):
        key = (int(m[1]), int(m[2]), int(m[3]))
        if key in RGB:
            return 'rgba(' + RGB[key] + ','
        return m[0]

    s = re.sub(
        r'rgba\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,',
        replace_rgb,
        s
    )

    if s != original:
        wr(f, s)
        n += 1

print('Palette fine-tuned in', n, 'file(s)')

c = rd(T)
if 'grape:' not in c:
    wr(
        T,
        c.replace(
            'masala:',
            "grape: '#43182F', ivory: '#FAF5EC', beige: '#EFE4D3', champagne: '#C8A96A', masala:",
            1
        )
    )
    print('Patched Tailwind luxury colors')

# 2. Global CSS
C = 'client/src/index.css'
s = rd(C)
s = s.replace(
    'rgba(107, 31, 42, .045) 1px',
    'rgba(107, 31, 42, .03) 1px'
)

if 'luxury-theme' not in s:
    s += r'''

/* luxury-theme */
:root {
  --ivory: #FAF5EC;
  --beige: #EFE4D3;
  --champagne: #C8A96A;
  --burgundy: #6B1F2A;
  --maroon: #3A1218;
  --grape: #43182F;
  --line: #E4D6BE;
  --ink: #2A1418;
  --ease: cubic-bezier(.22, .61, .36, 1);
}

html {
  scroll-padding-top: 8rem;
  -webkit-text-size-adjust: 100%;
}

@media (min-width: 1024px) {
  html { scroll-padding-top: 9.5rem; }
}

body {
  color: var(--ink);
  line-height: 1.65;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-rendering: optimizeLegibility;
  overflow-x: clip;
}

h1, h2, h3 {
  line-height: 1.15;
  text-wrap: balance;
}

p { text-wrap: pretty; }
img { max-width: 100%; }

.mx-auto.max-w-7xl {
  padding-left: clamp(1rem, 3vw, 2rem);
  padding-right: clamp(1rem, 3vw, 2rem);
}

.eyebrow {
  font-size: 11px;
  letter-spacing: .24em;
  text-transform: uppercase;
  font-weight: 700;
  color: #7E5A2B;
}

.btn {
  letter-spacing: .14em;
  font-size: 12px;
  font-weight: 600;
  border-radius: 6px;
  transition:
    background-color .25s var(--ease),
    color .25s var(--ease),
    transform .25s var(--ease),
    box-shadow .25s var(--ease),
    border-color .25s var(--ease);
}

.btn:hover:not(:disabled) { transform: translateY(-1px); }
.btn:active:not(:disabled) { transform: translateY(0); }

.btn-primary:hover:not(:disabled) {
  box-shadow: 0 12px 24px -12px rgba(107, 31, 42, .65),
  inset 0 0 0 1px rgba(200, 169, 106, .55);
}

.btn-gold:hover:not(:disabled) {
  box-shadow: 0 12px 24px -12px rgba(200, 169, 106, .8);
}

.btn-outline:hover:not(:disabled) {
  box-shadow: 0 10px 20px -12px rgba(107, 31, 42, .5);
}

.input {
  border-radius: 6px;
  padding: .65rem .85rem;
  transition: border-color .2s var(--ease), box-shadow .2s var(--ease);
}

.input:focus {
  border-color: var(--champagne);
  box-shadow: 0 0 0 3px rgba(200, 169, 106, .28);
  outline: none;
}

.card {
  border-radius: 10px;
  transition:
    box-shadow .35s var(--ease),
    border-color .35s var(--ease),
    transform .35s var(--ease);
}

.card:hover {
  box-shadow: 0 20px 40px -24px rgba(58, 18, 24, .4);
}

a, button { -webkit-tap-highlight-color: transparent; }
table { border-collapse: collapse; }
'''
    wr(C, s)
    print('Patched:', C)
else:
    wr(C, s)
    print('Luxury theme already exists')

# 3. Components styling
K = 'client/src/components.jsx'

component_changes = [
    (
        "transition duration-500 ${p.images?.[1] ? 'group-hover:opacity-0' : 'group-hover:scale-105'}",
        "transition-all duration-700 ease-out ${p.images?.[1] ? 'group-hover:opacity-0' : 'group-hover:scale-[1.06]'}",
        'group-hover:scale-[1.06]'
    ),
    (
        'opacity-0 transition duration-500 group-hover:opacity-100',
        'opacity-0 transition duration-700 group-hover:scale-[1.04] group-hover:opacity-100',
        'group-hover:scale-[1.04]'
    ),
    (
        'absolute left-2 top-2 rounded-full bg-maroon px-2 py-0.5 text-xs font-semibold text-white',
        'absolute left-3 top-3 rounded-[3px] bg-maroon px-2 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-white',
        'rounded-[3px] bg-maroon px-2 py-1'
    ),
    (
        'absolute right-2 top-2 rounded-full bg-white/90 p-1.5 text-maroon shadow',
        'absolute right-3 top-3 rounded-full bg-white/95 p-2 text-maroon shadow-sm ring-1 ring-black/5 transition hover:bg-maroon hover:text-white',
        'ring-1 ring-black/5 transition hover:bg-maroon'
    ),
    (
        '<p className="text-xs text-stone-500">{p.brand?.name',
        '<p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-stone-500">{p.brand?.name',
        'uppercase tracking-[0.16em] text-stone-500">{p.brand'
    ),
    (
        'className="mt-0.5 line-clamp-2 min-h-[2.5rem] text-sm font-medium hover:text-maroon"',
        'className="mt-1 line-clamp-2 min-h-[2.75rem] font-display text-[15px] font-semibold leading-snug text-stone-900 transition hover:text-maroon"',
        'min-h-[2.75rem] font-display'
    ),
    (
        '<span className="font-semibold text-maroon">{inr(p.price)}</span>',
        '<span className="font-display text-lg font-bold text-maroon">{inr(p.price)}</span>',
        'font-display text-lg font-bold text-maroon'
    ),
    (
        '<div className="flex flex-1 flex-col p-3">',
        '<div className="flex flex-1 flex-col p-4">',
        'flex flex-1 flex-col p-4'
    ),
    (
        'grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4',
        'grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4',
        'gap-4 sm:gap-6 md:grid-cols-3'
    ),
    (
        '<Reveal as="section" className="mx-auto max-w-7xl px-4 py-8">',
        '<Reveal as="section" className="mx-auto max-w-7xl px-4 py-10 sm:py-14">',
        'px-4 py-10 sm:py-14'
    ),
    (
        '<h2 className="text-2xl text-maroon sm:text-3xl">{title}</h2>',
        '<h2 className="text-[1.75rem] leading-tight text-maroon sm:text-4xl">{title}</h2>',
        'text-[1.75rem] leading-tight text-maroon sm:text-4xl'
    ),
    (
        '<p className="mt-1 text-sm text-stone-500">{sub}</p>',
        '<p className="mt-2 text-sm tracking-wide text-stone-600">{sub}</p>',
        'mt-2 text-sm tracking-wide text-stone-600'
    ),
    (
        'from-[#6B1F2A] via-[#3A1218] to-[#6B1F2A]',
        'from-[#6B1F2A] via-[#43182F] to-[#3A1218]',
        'via-[#43182F]'
    ),
    (
        'repeating-linear-gradient(45deg,',
        'radial-gradient(circle at 90% 100%, rgba(67,24,47,.6), transparent 50%), repeating-linear-gradient(45deg,',
        'rgba(67,24,47,.6)'
    )
]

for old, new, marker in component_changes:
    soft(K, old, new, marker)

# 4. Home page styling
H = 'client/src/pages/Home.jsx'

home_changes = [
    (
        'rounded-2xl px-0 sm:px-4',
        'rounded-xl px-0 sm:px-4',
        'rounded-xl px-0 sm:px-4'
    ),
    (
        'bg-gradient-to-r from-black/55 to-transparent p-6 sm:p-12',
        'bg-gradient-to-r from-[#240A10]/85 via-[#240A10]/45 to-transparent p-6 sm:p-14',
        'from-[#240A10]/85 via-[#240A10]/45'
    ),
    (
        'text-2xl leading-tight sm:text-4xl',
        'text-3xl leading-[1.08] sm:text-5xl',
        'text-3xl leading-[1.08] sm:text-5xl'
    ),
    (
        'group relative min-h-[180px] overflow-hidden rounded-2xl bg-maroon text-white',
        'group relative min-h-[200px] overflow-hidden rounded-xl bg-maroon text-white ring-1 ring-gold/30',
        'min-h-[200px] overflow-hidden rounded-xl'
    ),
    (
        'bg-gradient-to-r from-black/70 via-black/30 to-transparent',
        'bg-gradient-to-r from-[#240A10]/85 via-[#240A10]/35 to-transparent',
        'from-[#240A10]/85 via-[#240A10]/35 to-transparent'
    ),
    (
        '<div className="relative flex min-h-[180px] flex-col justify-end p-5">',
        '<div className="relative flex min-h-[200px] flex-col justify-end p-6">',
        'min-h-[200px] flex-col justify-end p-6'
    )
]

for old, new, marker in home_changes:
    soft(H, old, new, marker)

if skipped:
    print('\nSome cosmetic changes were skipped:')
    for item in skipped:
        print('  -', item)

print('\nLuxury styling script completed.')
print('Next: cd client && npm run build')
print('After successful build, commit and push your changes.')
