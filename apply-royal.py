import os
import sys

ROOT = "client/src"

if not os.path.isdir(ROOT):
    sys.exit("ERROR: Run inside premium-ecommerce-mern project root.")

# Find React application entry
app = None

for name in ["App.jsx", "App.js"]:
    path = os.path.join(ROOT, name)
    if os.path.isfile(path):
        app = path
        break

if not app:
    sys.exit("ERROR: client/src/App.jsx or App.js not found.")

css = r'''
/* ==========================================
   ROYAL WINE - LUXURY PARALLAX DESIGN
   ========================================== */

:root {
  --royal-black: #10050B;
  --royal-dark: #190811;
  --royal-wine: #350D20;
  --royal-burgundy: #58152F;
  --royal-grape: #70264B;
  --royal-cherry: #923B60;
  --royal-gold: #C6A15B;
  --royal-light-gold: #E5CA91;
  --royal-cream: #F5E9E9;
  --royal-muted: #C6ADB6;
}

html {
  scroll-behavior: smooth;
  background: var(--royal-black);
}

body {
  margin: 0;
  color: var(--royal-cream);
  background:
    radial-gradient(ellipse at 15% 5%, rgba(112,38,75,.22), transparent 35%),
    radial-gradient(ellipse at 85% 45%, rgba(88,21,47,.18), transparent 40%),
    var(--royal-black);
  font-family: 'Cormorant Garamond', Georgia, serif;
  overflow-x: hidden;
}

/* Luxury fixed parallax atmosphere */

body::before,
body::after {
  content: "";
  position: fixed;
  pointer-events: none;
  z-index: 0;
  border-radius: 50%;
  filter: blur(100px);
}

body::before {
  width: 450px;
  height: 450px;
  top: 5%;
  left: -220px;
  background: rgba(112,38,75,.15);
}

body::after {
  width: 400px;
  height: 400px;
  right: -200px;
  bottom: 5%;
  background: rgba(198,161,91,.08);
}

/* Content layers */

#root {
  position: relative;
  isolation: isolate;
  z-index: 1;
}

main {
  position: relative;
}

/* Royal headings */

h1, h2, h3 {
  color: var(--royal-cream);
  letter-spacing: .025em;
}

h1 {
  font-weight: 600;
  letter-spacing: .045em;
}

h2 {
  font-weight: 500;
}

/* Luxury navigation */

header {
  position: relative;
  z-index: 100;
  background: rgba(24, 7, 16, .91);
  backdrop-filter: blur(22px);
  -webkit-backdrop-filter: blur(22px);
  border-bottom: 1px solid rgba(198,161,91,.25);
}

nav {
  color: var(--royal-cream);
}

/* Royal links */

a {
  transition: color .35s ease, opacity .35s ease;
}

a:hover {
  color: var(--royal-light-gold);
}

/* Gold luxury buttons */

button {
  transition:
    transform .35s ease,
    background .35s ease,
    border-color .35s ease,
    box-shadow .35s ease;
}

button:hover {
  border-color: var(--royal-gold);
}

/* Product cards */

[class*="product-card"],
[class*="ProductCard"],
[class*="product-card"] > div {
  transition:
    transform .45s cubic-bezier(.2,.8,.2,1),
    box-shadow .45s ease,
    border-color .45s ease;
}

[class*="product-card"]:hover,
[class*="ProductCard"]:hover {
  transform: translateY(-7px);
  box-shadow: 0 20px 55px rgba(0,0,0,.42),
              0 0 25px rgba(198,161,91,.09);
}

/* Images */

img {
  transition: transform .7s cubic-bezier(.2,.8,.2,1);
}

[class*="product-card"]:hover img {
  transform: scale(1.045);
}

/* Royal borders */

[class*="card"],
[class*="Card"] {
  border-color: rgba(198,161,91,.16);
}

/* Parallax sections */

section {
  position: relative;
  scroll-margin-top: 90px;
}

/* Hero sections - cinematic layered background */

[class*="hero"],
[class*="Hero"],
.hero-section {
  position: relative;
  overflow: hidden;
  background:
    radial-gradient(ellipse at 75% 35%, rgba(146,59,96,.34), transparent 42%),
    radial-gradient(ellipse at 15% 85%, rgba(198,161,91,.12), transparent 38%),
    linear-gradient(120deg, #10050B 0%, #350D20 55%, #190811 100%);
  background-attachment: fixed;
  isolation: isolate;
}

[class*="hero"]::before,
[class*="Hero"]::before,
.hero-section::before {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: -1;
  background:
    linear-gradient(110deg, transparent 40%, rgba(198,161,91,.08)),
    repeating-linear-gradient(
      90deg,
      transparent,
      transparent 120px,
      rgba(198,161,91,.025) 121px
    );
}

/* Gold ornamental divider */

[class*="section-title"]::after,
[class*="SectionTitle"]::after {
  content: "";
  display: block;
  width: 65px;
  height: 2px;
  margin-top: 14px;
  background: linear-gradient(
    90deg,
    transparent,
    var(--royal-gold),
    transparent
  );
}

/* Luxury footer */

footer {
  position: relative;
  background:
    radial-gradient(ellipse at 50% 0%, rgba(112,38,75,.2), transparent 55%),
    linear-gradient(180deg, #190811, #0B0308);
  border-top: 1px solid rgba(198,161,91,.3);
  color: var(--royal-cream);
}

/* Gold text utility */

.royal-gold {
  color: var(--royal-gold);
}

/* Scrollbar */

::-webkit-scrollbar {
  width: 8px;
}

::-webkit-scrollbar-track {
  background: #10050B;
}

::-webkit-scrollbar-thumb {
  background: linear-gradient(#70264B, #C6A15B);
  border-radius: 20px;
}

/* Selection */

::selection {
  background: #70264B;
  color: #FFFFFF;
}

/* Smooth reduced-motion support */

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    scroll-behavior: auto !important;
    transition-duration: .01ms !important;
    animation-duration: .01ms !important;
  }
}

/* Mobile performance */

@media (max-width: 768px) {
  [class*="hero"],
  [class*="Hero"],
  .hero-section {
    background-attachment: scroll;
  }

  body::before,
  body::after {
    filter: blur(65px);
  }
}
'''

css_path = os.path.join(ROOT, "royal-luxury.css")

with open(css_path, "w", encoding="utf-8") as f:
    f.write(css)

with open(app, "r", encoding="utf-8") as f:
    source = f.read()

if "royal-luxury.css" not in source:
    source = 'import "./royal-luxury.css";\n' + source

    with open(app, "w", encoding="utf-8") as f:
        f.write(source)

print("\nROYAL LUXURY CSS INSTALLED")
print("App file:", app)
print("CSS file:", css_path)
print("\nRestart your React client.")
