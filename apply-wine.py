#!/usr/bin/env python3

import os
import re
import glob
import sys

print("\nROYAL WINE & GRAPE LUXURY THEME")
print("--------------------------------\n")

if not os.path.isdir("client/src"):
    sys.exit("ERROR: Run inside premium-ecommerce-mern project root.")

T = "client/tailwind.config.js"

if not os.path.isfile(T):
    sys.exit("ERROR: Tailwind config not found.")

with open(T, encoding="utf-8") as f:
    config = f.read()

if not any(x in config for x in ("masala:", "azure:", "wine:")):
    sys.exit("ERROR: Existing masala/azure palette not found.")

# Royal Wine palette
HEX = {
    # Previous Azure -> Royal Wine
    "#00050F": "#180810",
    "#001642": "#260B18",
    "#002775": "#360D20",
    "#0038A8": "#58152F",
    "#0049DB": "#70264B",
    "#0F5FFF": "#8A3157",
    "#4281FF": "#C6A15B",

    # Previous Azure light colours
    "#DCE8FF": "#F3E6EB",
    "#F3F7FF": "#F7F0F2",
    "#C9D8F6": "#E8D7DE",
    "#FBFDFF": "#FFFCFA",
    "#EEF4FF": "#F4EAEE",
    "#DCE6FA": "#EADDE2",
    "#1A5BE8": "#A33C62",
    "#6A9BFF": "#D8B978",

    # Original brown palette -> Royal Wine
    "#392418": "#58152F",
    "#151613": "#180810",
    "#21221B": "#260B18",
    "#5B5348": "#70264B",
    "#A69A8C": "#C6A15B",
    "#E0D7CC": "#F3E6EB",
    "#F2E9E0": "#F7F0F2",
    "#D8CEC1": "#E8D7DE",
    "#FCFAF7": "#FFFCFA",
    "#F7F1EA": "#F4EAEE",
    "#E6DED3": "#EADDE2",
    "#4A2F1E": "#8A3157",
    "#2B2A22": "#360D20",
    "#BDB2A4": "#D8B978",
}

RGB = {
    # Azure RGB
    (0, 5, 15): "24, 8, 16",
    (0, 22, 66): "38, 11, 24",
    (0, 39, 117): "54, 13, 32",
    (0, 56, 168): "88, 21, 47",
    (0, 73, 219): "112, 38, 75",
    (15, 95, 255): "138, 49, 87",
    (66, 129, 255): "198, 161, 91",

    # Original brown RGB
    (57, 36, 24): "88, 21, 47",
    (21, 22, 19): "24, 8, 16",
    (166, 154, 140): "198, 161, 91",
    (224, 215, 204): "243, 230, 235",
}

files = [
    f for f in glob.glob("client/src/**/*", recursive=True)
    if f.endswith((".jsx", ".js", ".css", ".html"))
]

files += ["client/index.html", T]

changed = 0

for path in set(files):
    if not os.path.isfile(path):
        continue

    with open(path, encoding="utf-8") as f:
        content = f.read()

    original = content

    for old, new in HEX.items():
        content = re.sub(
            re.escape(old),
            new,
            content,
            flags=re.IGNORECASE
        )

    def rgba_replace(match):
        key = (
            int(match.group(1)),
            int(match.group(2)),
            int(match.group(3))
        )
        if key in RGB:
            return "rgba(" + RGB[key] + ","
        return match.group(0)

    content = re.sub(
        r"rgba\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,",
        rgba_replace,
        content
    )

    # Update old Azure utility class references
    content = re.sub(r"\bazure-", "wine-", content)

    if content != original:
        with open(path, "w", encoding="utf-8") as f:
            f.write(content)
        changed += 1

print("Updated colours in", changed, "files.")

# Add Royal Wine Tailwind colour scale
with open(T, encoding="utf-8") as f:
    config = f.read()

if "wine:" not in config:
    if "azure:" in config:
        config = re.sub(r"\bazure\s*:", "wine:", config, count=1)

    elif "masala:" in config:
        wine_scale = (
            "wine: { "
            "950: '#180810', "
            "900: '#260B18', "
            "800: '#360D20', "
            "700: '#58152F', "
            "600: '#70264B', "
            "500: '#8A3157', "
            "400: '#C6A15B', "
            "300: '#D8B978' "
            "}, masala:"
        )

        config = config.replace(
            "masala:",
            wine_scale,
            1
        )
    else:
        sys.exit("Could not add Royal Wine Tailwind scale.")

    with open(T, "w", encoding="utf-8") as f:
        f.write(config)

    print("Royal Wine Tailwind scale added.")

# Update demo banners
for name, c1, c2 in (
    ("b1", "#180810", "#58152F"),
    ("b2", "#260B18", "#8A3157")
):
    path = f"server/uploads/seed/{name}.svg"

    if os.path.exists(path):
        svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 600">
<defs>
<linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
<stop offset="0" stop-color="{c1}"/>
<stop offset="0.55" stop-color="{c2}"/>
<stop offset="1" stop-color="#70264B"/>
</linearGradient>
</defs>
<rect width="1600" height="600" fill="url(#g)"/>
<circle cx="1280" cy="300" r="260" fill="#C6A15B" opacity=".10"/>
<circle cx="1280" cy="300" r="170" fill="#D8B978" opacity=".14"/>
<circle cx="1280" cy="300" r="90" fill="#F3E6EB" opacity=".08"/>
</svg>'''

        with open(path, "w", encoding="utf-8") as f:
            f.write(svg)

        print("Updated banner:", path)

print("\n--------------------------------")
print("ROYAL WINE THEME APPLIED!")
print("--------------------------------")
print("Restart your client.")
print("Hard refresh: Cmd + Shift + R")
