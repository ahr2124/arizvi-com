#!/usr/bin/env python3
"""Add pictures to the Girmitiya picture archive (public/girmitiya/index.html).

The page carries its own catalogue: a JSON block (<script id="data">) with one
entry for each picture, and one <li class="tile"> for each entry, in the same
order. This script reads both, adds the entries of a batch file, makes the WebP
copies (full/ up to 2000px, thumb/ within 640px), and writes the page again:
the catalogue, the wall, the country buttons, the counts and the date.

    python3 -I scripts/girmitiya-add.py scripts/girmitiya-2026-11-27.json /path/to/originals

The originals stay outside the repository. Each entry's "src" is a path under
that folder. Run it from the repository root. Running it again with the same
batch replaces that batch's entries, so a caption can be corrected in the batch
file and the page rebuilt.

Order on the wall: pictures first (photographs, postcards, illustrations), then
papers (documents, panels, books); in each, by country in the order of the
country buttons, then by catalogue number.
"""
import html
import json
import os
import re
import sys
from datetime import datetime

from PIL import Image, ImageOps

Image.MAX_IMAGE_PIXELS = None

PAGE = 'public/girmitiya/index.html'
MEDIA = 'public/media/girmitiya'
FULL, THUMB = 2000, 640
PICTURES = ('photo', 'postcard', 'illustration')
DATA_OPEN = '<script id="data" type="application/json">'
WALL_OPEN = '<ul class="wall" id="wall">\n'
TILE = re.compile(r'<li class="tile".*?</li>', re.S)


def esc(s):
    return html.escape(s, quote=True)


def code_of(it):
    return it['p'] + (' p%d' % it['pg'] if it['np'] > 1 else '')


def section_key(p):
    return re.match(r'[A-Z]\d+', p).group(0)


def number(p):
    m = re.match(r'([A-Z])(\d+)\.(\d+)$', p)
    return m.group(1), int(m.group(2)), int(m.group(3))


def tail_text(it, labels):
    bits = [labels['country'][it['co']], labels['type'][it['ty']], labels['era'][it['er']]]
    bits += [labels['theme'][t] for t in it['th']]
    return ' '.join(bits).lower()


def head_text(it):
    return ' '.join(x for x in [it['p'], code_of(it), it['t'], it['dt'], it['c'], it['cr'], it['n'], it['f']] if x).lower()


def tile_html(i, it, labels, section, size):
    ratio, w, h = size
    text = head_text(it) + ' ' + section + ' ' + tail_text(it, labels)
    code = code_of(it)
    badge = '<span class="badge">%d/%d</span>' % (it['pg'], it['np']) if it['np'] > 1 else ''
    return (
        '<li class="tile" style="--w:%.3f" data-i="%d" data-country="%s" data-era="%s" data-type="%s" data-themes="%s" data-text="%s">'
        '<button type="button" aria-label="%s"><img src="/media/girmitiya/thumb/%s.webp" width="%d" height="%d" alt="%s" loading="lazy" decoding="async">'
        '<span class="cap"><b>%s</b>%s</span>%s</button></li>'
    ) % (ratio, i, it['co'], it['er'], it['ty'], ' '.join(it['th']), esc(text),
         esc(code + ', ' + it['t']), it['img'], w, h, esc(it['t']), esc(code), esc(it['t']), badge)


def tile_size(img):
    """The tile's shape comes from the full-size copy, scaled to fit the thumbnail box."""
    with Image.open(os.path.join(MEDIA, 'full', img + '.webp')) as im:
        w, h = im.size
    k = min(1, THUMB / max(w, h))
    return w / h, round(w * k), round(h * k)


def make_webp(src, img, rotate):
    im = Image.open(src)
    if im.format == 'JPEG':
        im.draft('RGB', (FULL, FULL))  # decode a very large scan at a smaller size
    im = ImageOps.exif_transpose(im).convert('RGB')
    if rotate:
        im = im.rotate(-rotate, expand=True)  # "rotate" is degrees clockwise
    for folder, side, quality in (('full', FULL, 80), ('thumb', THUMB, 76)):
        out = im.copy()
        out.thumbnail((side, side), Image.LANCZOS)  # never enlarges
        out.save(os.path.join(MEDIA, folder, img + '.webp'), 'WEBP', quality=quality, method=6)


def list_of(names):
    """Fiji, Trinidad and Tobago, and Guyana - the serial comma keeps Trinidad and Tobago together."""
    return names[0] if len(names) == 1 else ', '.join(names[:-1]) + ', and ' + names[-1]


def swap(s, old, new, count=1):
    if s.count(old) != count:
        raise SystemExit('expected %d of %r in the page, found %d' % (count, old, s.count(old)))
    return s.replace(old, new)


def main(batch_path, originals):
    batch = json.load(open(batch_path, encoding='utf-8'))
    s = open(PAGE, encoding='utf-8').read()

    # --- read the page: catalogue, labels, tiles, and each section's name ---
    a = s.index(DATA_OPEN) + len(DATA_OPEN)
    b = s.index('</script>', a)
    data = json.loads(s[a:b])
    items, labels = data['items'], data['labels']
    w0 = s.index(WALL_OPEN) + len(WALL_OPEN)
    w1 = s.index('    </ul>', w0)
    tiles = TILE.findall(s[w0:w1])
    if len(tiles) != len(items) or '\n'.join(tiles) + '\n' != s[w0:w1]:
        raise SystemExit('the wall and the catalogue do not line up; stop')
    sections = {}
    for tile, it in zip(tiles, items):
        text = html.unescape(re.search(r' data-text="([^"]*)"', tile, re.S).group(1))
        head, tail = head_text(it), ' ' + tail_text(it, labels)
        if not (text.startswith(head + ' ') and text.endswith(tail)):
            raise SystemExit('cannot read the section of ' + code_of(it))
        sections[section_key(it['p'])] = text[len(head) + 1:len(text) - len(tail)]
    # the script must write the wall exactly as it stands before it changes anything
    for i, (tile, it) in enumerate(zip(tiles, items)):
        if tile_html(i, it, labels, sections[section_key(it['p'])], tile_size(it['img'])) != tile:
            raise SystemExit('would not reproduce the tile of ' + code_of(it) + '; stop')
    before = len(items)
    old_names = list(labels['country'].values())

    # --- the batch ---
    letters = {}  # catalogue letter -> country key, read from the page's own entries
    for it in items:
        letters[it['p'][0]] = it['co']
    for key, c in batch.get('countries', {}).items():
        labels['country'][key] = c['label']
        letters[c['letter']] = key
    sections.update(batch.get('sections', {}))
    credits = batch.get('credits', {})
    new_codes = {e['code'] for e in batch['items']}
    items = [it for it in items if it['p'] not in new_codes]  # a re-run replaces the batch
    added = 0
    for e in batch['items']:
        letter, _, _ = number(e['code'])
        co = letters[letter]
        if section_key(e['code']) not in sections:
            raise SystemExit('no section name for ' + e['code'])
        cr = e.get('cr', '')
        if cr.startswith('@'):
            cr = credits[cr[1:]]  # "@name" stands for a credit line the batch file spells out once
        note = e.get('n', '')
        if note.startswith('@'):
            note = batch['notes'][note[1:]]  # and the same for a note
        pages = e.get('pages') or [{'src': e['src'], 't': e['t'], 'th': e['th']}]
        for k, pg in enumerate(pages, 1):
            many = len(pages) > 1
            img = e['slug'] + ('-p%d' % k if many else '')
            make_webp(os.path.join(originals, pg['src']), img, e.get('rotate', 0))
            th = pg.get('th', e.get('th'))
            for t in th:
                if t not in labels['theme']:
                    raise SystemExit('unknown subject %s on %s' % (t, e['code']))
            items.append({
                'p': e['code'], 'pg': k if many else 0, 'np': len(pages),
                'dt': e.get('dt', pg['t']), 't': pg['t'], 'c': e.get('c', ''), 'cr': cr, 'n': note,
                's': e.get('s', ''), 'f': e.get('f', os.path.basename(pg['src'])),
                'co': co, 'th': th, 'ty': e['ty'], 'er': e['er'], 'img': img,
            })
            added += 1

    order = list(labels['country'])
    def key(it):
        letter, sec, plate = number(it['p'])
        return (0 if it['ty'] in PICTURES else 1, order.index(it['co']), sec, plate, it['pg'])
    kept = [it for it in items if it['p'] not in new_codes]
    if kept != sorted(kept, key=key):
        raise SystemExit('the page is not in the order this script keeps; stop')
    items.sort(key=key)
    codes = [(it['p'], it['pg']) for it in items]
    if len(set(codes)) != len(codes):
        raise SystemExit('a catalogue number is used twice')

    # --- write the page ---
    data['items'] = items
    wall = '\n'.join(tile_html(i, it, labels, sections[section_key(it['p'])], tile_size(it['img'])) for i, it in enumerate(items)) + '\n'
    s = s[:a] + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + s[b:]
    w0 = s.index(WALL_OPEN) + len(WALL_OPEN)
    w1 = s.index('    </ul>', w0)
    s = s[:w0] + wall + s[w1:]

    names = list(labels['country'].values())
    if names != old_names:
        s = swap(s, list_of(old_names), list_of(names), 4)  # description, share text, lede, footer
        buttons = ''.join('<button type="button" data-facet="country" data-value="%s">%s<span class="n"></span></button>' % (k, esc(v)) for k, v in labels['country'].items())
        s = re.sub(r'(<button type="button" data-facet="country" data-value="">All<span class="n"></span></button>)(?:<button type="button" data-facet="country" data-value="\w+">[^<]*<span class="n"></span></button>)+', lambda m: m.group(1) + buttons, s, count=1)
        old_letters = ''.join(k for k in letters if letters[k] in list(labels['country'])[:len(old_names)])
        s = swap(s, '^#([%s]\\d+' % old_letters, '^#([%s]\\d+' % ''.join(letters))
    s = swap(s, 'content="%d pictures from ' % before, 'content="%d pictures from ' % len(items))
    s = swap(s, '<b>%d pictures</b>' % before, '<b>%d pictures</b>' % len(items))
    if batch.get('updated'):  # the date only moves forward, so an older batch can be run again
        day = lambda x: datetime.strptime(x, '%d %B %Y')
        shown = re.search(r'<p>Updated ([^.<]+)\.', s)
        if day(batch['updated']) > day(shown.group(1)):
            s = s[:shown.start(1)] + batch['updated'] + s[shown.end(1):]
    open(PAGE, 'w', encoding='utf-8').write(s)
    print('%d pictures before, %d added, %d now' % (before, added, len(items)))


if __name__ == '__main__':
    if len(sys.argv) != 3:
        raise SystemExit(__doc__)
    main(sys.argv[1], sys.argv[2])
