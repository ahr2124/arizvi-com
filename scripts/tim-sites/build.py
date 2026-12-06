#!/usr/bin/env python3
"""Build one TIM-family product site.

Usage:  python3 scripts/tim-sites/build.py scripts/tim-sites/<site>    (from the arizvi-com repo root)

<site>/meta.json  keys: title, og_title, description, url, og_image, buy_url, product_name,
                  noindex (true while parked on arizvi.com), out (page path to write, relative to <site>)
<site>/page.html  the <body> markup. Placeholders:
    {{I:name}}   an inline Lucide icon from ICONS below
    {{LOGO}}     the official TIM horizontal logo (white grounds only)
    {{HEROWAVE}} the hero's bottom edge: the logo's three waves, cyan, sky, mist
    {{FOOTWAVE}} the same three waves at the top of the navy-deep footer
    {{DIAGRAM}}  the "insert inside your pad" diagram (title uses product_name)
    {{FALLBACK}} small insert graphic shown if the product photo fails to load
    {{BUY}}      meta.buy_url
Output: <site>/dist/index.html, one self-contained file (logo and favicon inlined), and a copy at meta.out.
Design: TIM Care design system (Claude design file, Nov 2026); see tim.css.
Copy must be US English.
"""
import base64, html, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))

ICONS = {
    "arrow-right": '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    "check": '<path d="M20 6 9 17l-5-5"/>',
    "chevron-down": '<path d="m6 9 6 6 6-6"/>',
    "info": '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
    "badge-check": '<path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"/><path d="m9 12 2 2 4-4"/>',
    "shield-check": '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
    "layers": '<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>',
    "droplets": '<path d="M7 16.3c2.2 0 4-1.83 4-4.05 0-1.16-.57-2.26-1.71-3.19S7.29 6.75 7 5.3c-.29 1.45-1.14 2.84-2.29 3.76S3 11.1 3 12.25c0 2.22 1.8 4.05 4 4.05z"/><path d="M12.56 6.6A10.97 10.97 0 0 0 14 3.02c.5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a6.98 6.98 0 0 1-11.91 4.97"/>',
    "droplet": '<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>',
    "wind": '<path d="M12.8 19.6A2 2 0 1 0 14 16H2"/><path d="M17.5 8a2.5 2.5 0 1 1 2 4H2"/><path d="M9.8 4.4A2 2 0 1 1 11 8H2"/>',
    "piggy-bank": '<path d="M19 5c-1.5 0-2.8 1.4-3 2-3.5-1.5-11-.3-11 5 0 1.8 0 3 2 4.5V20h4v-2h3v2h4v-4c1-.5 1.7-1 2-2h2v-4h-2c0-1-.5-1.5-1-2V5z"/><path d="M2 9v1c0 1.1.9 2 2 2h1"/><path d="M16 11h.01"/>',
    "clapperboard": '<path d="M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3Z"/><path d="m6.2 5.3 3.1 3.9"/><path d="m12.4 3.4 3.1 4"/><path d="M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',
    "users": '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    "plane": '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>',
    "moon": '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
    "dumbbell": '<path d="M14.4 14.4 9.6 9.6"/><path d="M18.657 21.485a2 2 0 1 1-2.829-2.828l-1.767 1.768a2 2 0 1 1-2.829-2.829l6.364-6.364a2 2 0 1 1 2.829 2.829l-1.768 1.767a2 2 0 1 1 2.828 2.829z"/><path d="m21.5 21.5-1.4-1.4"/><path d="M3.9 3.9 2.5 2.5"/><path d="M6.404 12.768a2 2 0 1 1-2.829-2.829l1.768-1.767a2 2 0 1 1-2.828-2.829l2.828-2.828a2 2 0 1 1 2.829 2.828l1.767-1.768a2 2 0 1 1 2.829 2.829z"/>',
    "presentation": '<path d="M2 3h20"/><path d="M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3"/><path d="m7 21 5-5 5 5"/>',
    "briefcase": '<path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><rect width="20" height="14" x="2" y="6" rx="2"/>',
    "glass": '<path d="M8 22h8"/><path d="M7 10h10"/><path d="M12 15v7"/><path d="M12 15a5 5 0 0 0 5-5c0-2-.5-4-2-8H9c-1.5 4-2 6-2 8a5 5 0 0 0 5 5Z"/>',
    "footprints": '<path d="M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0Z"/><path d="M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0Z"/><path d="M16 17h4"/><path d="M4 13h4"/>',
    "shirt": '<path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/>',
    "eye-off": '<path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"/><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"/><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"/><path d="m2 2 20 20"/>',
    "sparkles": '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/><path d="M20 3v4"/><path d="M22 5h-4"/><path d="M4 17v2"/><path d="M5 18H3"/>',
    "atom": '<circle cx="12" cy="12" r="1"/><path d="M20.2 20.2c2.04-2.03.02-7.36-4.5-11.9-4.54-4.52-9.87-6.54-11.9-4.5-2.04 2.03-.02 7.36 4.5 11.9 4.54 4.52 9.87 6.54 11.9 4.5Z"/><path d="M15.7 15.7c4.52-4.54 6.54-9.87 4.5-11.9-2.03-2.04-7.36-.02-11.9 4.5-4.52 4.54-6.54 9.87-4.5 11.9 2.03 2.04 7.36.02 11.9-4.5Z"/>',
    "flask": '<path d="M10 2v7.527a2 2 0 0 1-.211.896L4.72 20.55a1 1 0 0 0 .9 1.45h12.76a1 1 0 0 0 .9-1.45l-5.069-10.127A2 2 0 0 1 14 9.527V2"/><path d="M8.5 2h7"/><path d="M7 16h10"/>',
    "phone": '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/><path d="M14.05 2a9 9 0 0 1 8 7.94"/><path d="M14.05 6A5 5 0 0 1 18 10"/>',
    "shopping-bag": '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
}

HERO_WAVE = ('<svg class="wave" viewBox="0 0 1440 72" preserveAspectRatio="none" aria-hidden="true" focusable="false">'
             '<path d="M0 44C360 44 560 12 860 12C1100 12 1280 22 1440 8V72H0Z" fill="#00A5E2"/>'
             '<path d="M0 52C360 52 560 20 860 20C1100 20 1280 30 1440 16V72H0Z" fill="#54B4E5"/>'
             '<path d="M0 60C360 60 560 28 860 28C1100 28 1280 38 1440 24V72H0Z" fill="#A6D4F2"/>'
             '<path d="M0 68C360 68 560 36 860 36C1100 36 1280 46 1440 32V72H0Z" fill="#FFFFFF"/></svg>')

FOOT_WAVE = ('<svg class="waverule" viewBox="0 0 1440 40" preserveAspectRatio="none" aria-hidden="true" focusable="false" style="height:clamp(24px,3vw,40px)">'
             '<path d="M0 22C360 22 560 4 860 4C1100 4 1280 10 1440 2V40H0Z" fill="#00A5E2"/>'
             '<path d="M0 27C360 27 560 9 860 9C1100 9 1280 15 1440 7V40H0Z" fill="#54B4E5"/>'
             '<path d="M0 32C360 32 560 14 860 14C1100 14 1280 20 1440 12V40H0Z" fill="#A6D4F2"/>'
             '<path d="M0 37C360 37 560 19 860 19C1100 19 1280 25 1440 17V40H0Z" fill="#062D6A"/></svg>')

OUTER = ("M150 50C150 32 166 20 184 20H336C354 20 370 32 370 50C370 110 338 150 338 200"
         "C338 250 370 290 370 350C370 368 354 380 336 380H184C166 380 150 368 150 350"
         "C150 290 182 250 182 200C182 150 150 110 150 50Z")
INSET = ("M164 54C164 42 174 34 186 34H334C346 34 356 42 356 54C356 110 324 152 324 200"
         "C324 248 356 290 356 346C356 358 346 366 334 366H186C174 366 164 358 164 346"
         "C164 290 196 248 196 200C196 152 164 110 164 54Z")
INSERT = ("M212 74C212 63 220 56 230 56H290C300 56 308 63 308 74C308 130 296 162 296 200"
          "C296 238 308 270 308 326C308 337 300 344 290 344H230C220 344 212 337 212 326"
          "C212 270 224 238 224 200C224 162 212 130 212 74Z")


PULLON = ("M70 48C150 36 250 36 330 48L322 176C292 196 256 246 236 304H164"
          "C144 246 108 196 78 176Z")
BAND = "M70 48C150 36 250 36 330 48L326 74C248 62 152 62 74 74Z"
IN_PULLON = ("M168 104C168 96 174 92 182 92H218C226 92 232 96 232 104C232 160 226 190 226 220"
             "C226 250 230 270 230 290C230 298 224 302 216 302H184C176 302 170 298 170 290"
             "C170 270 174 250 174 220C174 190 168 160 168 104Z")


def diagram(product_name):
    """The insert lying inside a disposable absorbent pull-on, shown through the front panel."""
    t = html.escape(f"A {product_name} inside a disposable absorbent pull-on")
    return (
        '<svg class="diagram" viewBox="50 24 300 296" role="img" aria-labelledby="dgT">'
        f'<title id="dgT">{t}</title>'
        '<defs><linearGradient id="dgIns" x1="0" y1="0" x2="0" y2="1">'
        '<stop offset="0" stop-color="#54B4E5"/><stop offset="1" stop-color="#00A5E2"/></linearGradient>'
        f'<clipPath id="dgClip"><path d="{IN_PULLON}"/></clipPath></defs>'
        f'<path d="{PULLON}" fill="#EDF6FC"/>'
        f'<path d="{BAND}" fill="#A6D4F2" opacity=".45"/>'
        '<g fill="none" stroke="#A6D4F2" stroke-width="1.5" stroke-dasharray="5 6">'
        '<path d="M88 168C116 188 150 238 170 296"/><path d="M312 168C284 188 250 238 230 296"/></g>'
        f'<path d="{IN_PULLON}" fill="url(#dgIns)" opacity=".95"/>'
        '<g clip-path="url(#dgClip)" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".92">'
        '<path d="M172 168c9-6 19-6 28 0s19 6 28 0"/><path d="M172 196c9-6 19-6 28 0s19 6 28 0"/>'
        '<path d="M172 224c9-6 19-6 28 0s19 6 28 0"/></g>'
        f'<path d="{PULLON}" fill="none" stroke="#54B4E5" stroke-width="2" stroke-linejoin="round"/></svg>')


FALLBACK = ('<svg class="fallback" viewBox="200 44 120 312" aria-hidden="true" focusable="false">'
            f'<path d="{INSERT}" fill="#00A5E2"/>'
            '<g fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".92">'
            '<path d="M228 170c11-7 21-7 32 0s21 7 32 0"/><path d="M228 200c11-7 21-7 32 0s21 7 32 0"/>'
            '<path d="M228 230c11-7 21-7 32 0s21 7 32 0"/></g></svg>')


def icon(name):
    if name not in ICONS:
        raise SystemExit(f"unknown icon: {name}")
    return ('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" '
            'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'
            f'{ICONS[name]}</svg>')


def build(site):
    meta = json.load(open(os.path.join(site, "meta.json"), encoding="utf-8"))
    page = open(os.path.join(site, "page.html"), encoding="utf-8").read()
    css = open(os.path.join(HERE, "tim.css"), encoding="utf-8").read()
    extra = os.path.join(site, "extra.css")  # optional site-only styles, appended after the shared CSS
    if os.path.exists(extra):
        css += "\n/* site-only */\n" + open(extra, encoding="utf-8").read()
    page = re.sub(r"\{\{I:([a-z0-9-]+)\}\}", lambda m: icon(m.group(1)), page)
    logo_b64 = base64.b64encode(open(os.path.join(HERE, "assets", "tim-horizontal.png"), "rb").read()).decode()
    logo = (f'<img class="tim-logo" src="data:image/png;base64,{logo_b64}" '
            'alt="TIM, Total Incontinence Management" width="640" height="148">')
    page = (page.replace("{{LOGO}}", logo)
                .replace("{{HEROWAVE}}", HERO_WAVE)
                .replace("{{FOOTWAVE}}", FOOT_WAVE)
                .replace("{{DIAGRAM}}", diagram(meta.get("product_name", "insert")))
                .replace("{{FALLBACK}}", FALLBACK)
                .replace("{{BUY}}", html.escape(meta["buy_url"], quote=True)))
    left = re.findall(r"\{\{[^}]*\}\}", page)
    if left:
        raise SystemExit(f"unresolved placeholders: {left}")
    # One self-contained file: the logo and favicon are inlined, so the page works at any address
    # (its own domain, a Netlify project, or a folder such as arizvi.com/worryfreepads/).
    fav_b64 = base64.b64encode(open(os.path.join(HERE, "assets", "tim-favicon.png"), "rb").read()).decode()
    favicon_uri = f"data:image/png;base64,{fav_b64}"
    e = lambda k: html.escape(meta[k], quote=True)
    robots = '<meta name="robots" content="noindex">\n' if meta.get("noindex") else ""
    head = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{e('title')}</title>
<meta name="description" content="{e('description')}">
<link rel="canonical" href="{e('url')}">
<meta name="theme-color" content="#062D6A">
{robots}<link rel="icon" href="{html.escape(favicon_uri, quote=True)}" type="image/png">
<meta property="og:type" content="website">
<meta property="og:title" content="{e('og_title')}">
<meta property="og:description" content="{e('description')}">
<meta property="og:url" content="{e('url')}">
<meta property="og:image" content="{e('og_image')}">
<meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600&display=swap">
<style>
{css}</style>
</head>
<body>
"""
    out = head + page.strip() + "\n</body>\n</html>\n"
    dist = os.path.join(site, "dist")
    os.makedirs(dist, exist_ok=True)
    open(os.path.join(dist, "index.html"), "w", encoding="utf-8").write(out)
    print(f"built {dist}/index.html ({len(out):,} bytes, single file)")
    if meta.get("out"):  # e.g. "../../../public/worryfreepads/index.html", relative to the site folder
        target = os.path.normpath(os.path.join(site, meta["out"]))
        os.makedirs(os.path.dirname(target), exist_ok=True)
        open(target, "w", encoding="utf-8").write(out)
        print(f"  and {target}")


if __name__ == "__main__":
    build(os.path.abspath(sys.argv[1]))
