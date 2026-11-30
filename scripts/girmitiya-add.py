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

A batch can also carry recordings (a "sounds" list). Each becomes a card with a
player in the Voices and sound section before the footer, and its audio goes to
public/media/girmitiya/sound/ (an .mp3 as it is, anything else through ffmpeg).
A recording marked "film": true is a film: it gets a video player in the same
section, and goes to public/media/girmitiya/film/ as an .mp4 at up to 720p
(H.264 and AAC, so GitHub's 100 MB limit on a file is never near) with a still
beside it as the poster. "vf" replaces the default ffmpeg filter and "poster_at"
sets the second the still is taken from. A film already converted is left as it
is; delete its .mp4 to convert it again.

Order on the wall: pictures first (photographs, postcards, illustrations), then
papers (documents, panels, books); in each, by country in the order of the
country buttons, then by catalogue number.
"""
import html
import json
import os
import re
import shutil
import subprocess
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
SOUND_OPEN, SOUND_CLOSE = '<!-- sound -->\n', '<!-- /sound -->\n'  # the recordings, before the footer
HEAR_OPEN, HEAR_CLOSE = '<!-- hear -->', '<!-- /hear -->'  # the link to them, beside the hero's button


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


def length(seconds):
    return '%d min %02d s' % divmod(int(seconds), 60)


def sound_html(sounds, labels):
    """The Voices and sound section: one card for each recording, with a player."""
    if not sounds:
        return ''
    places = []
    for x in sounds:
        if labels['country'][x['co']] not in places:
            places.append(labels['country'][x['co']])
    cards = []
    for x in sounds:
        meta = ' '.join(b for b in [x['s'], 'File: ' + x['f'] if x['f'] else ''] if b)
        cards.append(
            '<li class="track" id="%s"><p class="code">%s &#183; %s &#183; %s</p><h3>%s</h3>'
            '%s'
            '<p class="text">%s</p>%s%s%s</li>'
            % (x['p'], x['p'], esc(labels['country'][x['co']]), length(x['dur']), esc(x['t']), player_html(x), esc(x['c']),
               '<p class="credit">%s</p>' % esc(x['cr']) if x['cr'] else '',
               '<p class="credit">%s</p>' % esc(x['n']) if x['n'] else '',
               '<p class="meta">%s</p>' % esc(meta) if meta else ''))
    return (
        '<section class="sound" id="sound" aria-labelledby="sound-title">\n  <div class="wrap">\n'
        '    <h2 id="sound-title">Voices and sound</h2>\n'
        '    <p class="lead"><b>%d recording%s</b> from %s, sent with the pictures for the exhibition.</p>\n'
        '    <ul class="tracks">\n%s\n    </ul>\n  </div>\n</section>\n'
    ) % (len(sounds), '' if len(sounds) == 1 else 's', list_of(places), '\n'.join(cards))


def player_html(x):
    if x.get('v'):  # a film
        return ('<video controls preload="none" playsinline poster="/media/girmitiya/film/%s.jpg" '
                'src="/media/girmitiya/film/%s.mp4"></video>' % (x['src'], x['src']))
    return '<audio controls preload="metadata" src="/media/girmitiya/sound/%s.mp3"></audio>' % x['src']


FILM_CSS = '.track video { display: block; width: 100%; height: auto; margin: 16px 0 0; background: #000; }\n'


def make_film(src, slug, vf, poster_at):
    """A film for the web: H.264 and AAC in an .mp4 at up to 720p and 30 frames a second, and a still as its poster."""
    os.makedirs(os.path.join(MEDIA, 'film'), exist_ok=True)
    out = os.path.join(MEDIA, 'film', slug + '.mp4')
    if not os.path.exists(out):
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-vf', vf, '-fpsmax', '30',
                        '-codec:v', 'libx264', '-preset', 'slow', '-crf', '25', '-pix_fmt', 'yuv420p',
                        '-codec:a', 'aac', '-b:a', '128k', '-ac', '2', '-movflags', '+faststart', out], check=True)
    still = os.path.join(MEDIA, 'film', slug + '.jpg')
    if not os.path.exists(still):
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(poster_at), '-i', out, '-frames:v', '1', '-q:v', '4', still], check=True)
    return out


def hear_html(sounds):
    return '<a class="btn alt" href="#sound">Hear the recordings <span aria-hidden="true">&#8595;</span></a>' if sounds else ''


def between(s, a, b):
    i = s.index(a) + len(a)
    return i, s.index(b, i)


def list_of(names):
    """Fiji, Trinidad and Tobago, and Guyana - the serial comma keeps Trinidad and Tobago together."""
    if len(names) < 3:
        return ' and '.join(names)
    return ', '.join(names[:-1]) + ', and ' + names[-1]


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
    sounds = data.get('sounds', [])
    if sounds or batch.get('sounds'):
        if SOUND_OPEN not in s or HEAR_OPEN not in s:
            raise SystemExit('the page has no place for recordings; stop')
    if SOUND_OPEN in s:  # and the recordings exactly as they stand
        i, j = between(s, SOUND_OPEN, SOUND_CLOSE)
        k, m = between(s, HEAR_OPEN, HEAR_CLOSE)
        if s[i:j] != sound_html(sounds, labels) or s[k:m] != hear_html(sounds):
            raise SystemExit('would not reproduce the recordings as they stand; stop')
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
    new_codes = {e['code'] for e in batch.get('items', [])}
    items = [it for it in items if it['p'] not in new_codes]  # a re-run replaces the batch
    added = 0
    for e in batch.get('items', []):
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

    # recordings: an .mp3 is copied as it is, anything else is converted (needs ffmpeg)
    for e in batch.get('sounds', []):
        letter, _, _ = number(e['code'])
        src = os.path.join(originals, e['src'])
        os.makedirs(os.path.join(MEDIA, 'sound'), exist_ok=True)
        out = os.path.join(MEDIA, 'sound', e['slug'] + '.mp3')
        if e.get('film'):
            out = make_film(src, e['slug'], e.get('vf', "scale=-2:'min(720,ih)'"), e.get('poster_at', 3))
        elif src.lower().endswith('.mp3'):
            shutil.copyfile(src, out)
        else:
            rate = ['-b:a', e['bitrate']] if e.get('bitrate') else ['-q:a', '4']  # e.g. "64k" for speech
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-vn', '-codec:a', 'libmp3lame'] + rate + [out], check=True)
        dur = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out], capture_output=True, text=True, check=True).stdout
        cr, note = e.get('cr', ''), e.get('n', '')
        if cr.startswith('@'):
            cr = credits[cr[1:]]
        if note.startswith('@'):
            note = batch['notes'][note[1:]]
        sounds = [x for x in sounds if x['p'] != e['code']] + [{
            'p': e['code'], 't': e['t'], 'c': e.get('c', ''), 'cr': cr, 'n': note, 's': e.get('s', ''),
            'f': e.get('f', os.path.basename(e['src'])), 'co': letters[letter], 'dur': int(float(dur)), 'src': e['slug'],
            **({'v': 1} if e.get('film') else {}),
        }]
    sounds.sort(key=lambda x: (list(labels['country']).index(x['co']),) + number(x['p'])[1:])  # by country, as on the wall
    if {x['p'] for x in sounds} & {it['p'] for it in items}:
        raise SystemExit('a recording and a picture share a catalogue number')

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
    if sounds:
        data['sounds'] = sounds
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
    if any(x.get('v') for x in sounds) and FILM_CSS not in s:  # the film player's style, once
        s = swap(s, '.track audio { display: block; width: 100%; margin: 16px 0 0; }\n', '.track audio { display: block; width: 100%; margin: 16px 0 0; }\n' + FILM_CSS)
    if SOUND_OPEN in s:
        i, j = between(s, SOUND_OPEN, SOUND_CLOSE)
        s = s[:i] + sound_html(sounds, labels) + s[j:]
        i, j = between(s, HEAR_OPEN, HEAR_CLOSE)
        s = s[:i] + hear_html(sounds) + s[j:]
    open(PAGE, 'w', encoding='utf-8').write(s)
    print('%d pictures before, %d added, %d now; %d recordings' % (before, added, len(items), len(sounds)))


if __name__ == '__main__':
    if len(sys.argv) != 3:
        raise SystemExit(__doc__)
    main(sys.argv[1], sys.argv[2])
