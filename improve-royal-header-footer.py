import os
import re
import sys
import glob

ROOT = "client/src"

if not os.path.isdir(ROOT):
    sys.exit("Run inside premium-ecommerce-mern project root.")

# Locate header and footer components
extensions = (".jsx", ".js", ".tsx", ".ts")

files = [
    f for f in glob.glob(ROOT + "/**/*", recursive=True)
    if os.path.isfile(f) and f.endswith(extensions)
]

def find_component(keyword):
    matches = []

    for path in files:
        if keyword.lower() in os.path.basename(path).lower():
            matches.append(path)

    return matches

headers = find_component("header")
footers = find_component("footer")

print("\nHEADER FILES:")
for f in headers:
    print(" ", f)

print("\nFOOTER FILES:")
for f in footers:
    print(" ", f)

# Premium Royal Header and Footer CSS
css = r'''
/* ==========================================
   ROYAL WINE - HEADER & FOOTER REFINEMENT
   ========================================== */

:root {
  --luxury-bg: #14070D;
  --luxury-wine: #351020;
  --luxury-burgundy: #58152F;
  --luxury-gold: #C6A15B;
  --luxury-champagne: #E5D2A6;
  --luxury-text: #F7EDF0;
  --luxury-muted: #BDA8B0;
}

/* ==========================
   HEADER
   ========================== */

header {
  position: relative;
  z-index: 100;
  background: #170811 !important;
  color: var(--luxury-text);
  border-bottom: 1px solid rgba(198,161,91,.22);
  box-shadow: 0 5px 25px rgba(0,0,0,.16);
}

header nav {
  color: var(--luxury-text);
}

header a {
  color: var(--luxury-text);
  text-decoration: none;
  transition: color .25s ease;
}

header a:hover {
  color: var(--luxury-champagne);
}

/* Header icons */

header button,
header svg {
  transition: all .25s ease;
}

header button:hover {
  color: var(--luxury-gold);
}

/* Header logo */

header img {
  object-fit: contain;
}

/* Header menu */

header [class*="menu"],
header [class*="dropdown"],
header [class*="mega"] {
  border-color: rgba(198,161,91,.2);
}

/* ==========================
   FOOTER
   ========================== */

footer {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  background: #10050B !important;
  color: var(--luxury-text);
  border-top: 1px solid rgba(198,161,91,.35);
  padding-top: 30px;
}

footer::before {
  content: "";
  position: absolute;
  top: 0;
  left: 10%;
  width: 80%;
  height: 1px;
  background: linear-gradient(
    90deg,
    transparent,
    rgba(198,161,91,.65),
    transparent
  );
}

footer h2,
footer h3,
footer h4 {
  color: var(--luxury-champagne);
  letter-spacing: .04em;
  font-weight: 500;
}

footer p {
  color: var(--luxury-muted);
  line-height: 1.8;
}

footer a {
  color: var(--luxury-muted);
  text-decoration: none;
  transition: color .25s ease, padding-left .25s ease;
}

footer a:hover {
  color: var(--luxury-gold);
  padding-left: 3px;
}

footer button {
  transition: all .3s ease;
}

footer button:hover {
  color: var(--luxury-gold);
}

/* Gold separators */

footer hr,
footer [class*="border"] {
  border-color: rgba(198,161,91,.17);
}

/* Newsletter input */

footer input {
  background: rgba(255,255,255,.035) !important;
  border: 1px solid rgba(198,161,91,.3) !important;
  color: var(--luxury-text) !important;
  outline: none;
  border-radius: 2px;
}

footer input:focus {
  border-color: var(--luxury-gold) !important;
  box-shadow: 0 0 0 2px rgba(198,161,91,.08);
}

footer input::placeholder {
  color: #9D8791;
}

/* Newsletter and action buttons */

footer button[type="submit"] {
  background: var(--luxury-gold);
  color: #1B0B11;
  border: 1px solid var(--luxury-gold);
  letter-spacing: .08em;
  text-transform: uppercase;
}

footer button[type="submit"]:hover {
  background: var(--luxury-champagne);
  transform: translateY(-2px);
}

/* Social links */

footer a[href*="instagram"],
footer a[href*="facebook"],
footer a[href*="youtube"],
footer a[href*="twitter"] {
  transition: color .3s ease, transform .3s ease;
}

footer a:hover svg {
  color: var(--luxury-gold);
  transform: translateY(-2px);
}

/* Footer bottom */

footer small {
  color: #A58E99;
}

/* Remove excessive visual noise */

footer::after {
  content: none;
}

/* Mobile */

@media (max-width: 768px) {
  footer {
    padding-top: 24px;
  }

  footer p {
    line-height: 1.65;
  }

  header {
    box-shadow: 0 3px 15px rgba(0,0,0,.22);
  }
}
'''

css_path = os.path.join(ROOT, "royal-header-footer.css")

with open(css_path, "w", encoding="utf-8") as f:
    f.write(css)

# Import CSS into App entry
app = None

for name in ("App.jsx", "App.js"):
    candidate = os.path.join(ROOT, name)
    if os.path.isfile(candidate):
        app = candidate
        break

if not app:
    sys.exit("App.jsx/App.js not found. CSS created but import manually.")

with open(app, "r", encoding="utf-8") as f:
    content = f.read()

if "royal-header-footer.css" not in content:
    content = 'import "./royal-header-footer.css";\n' + content

    with open(app, "w", encoding="utf-8") as f:
        f.write(content)

print("\n================================")
print("ROYAL HEADER & FOOTER CSS READY")
print("================================")
print("CSS:", css_path)
print("App:", app)
print("Header files found:", len(headers))
print("Footer files found:", len(footers))
print("\nRestart client and refresh browser.")
