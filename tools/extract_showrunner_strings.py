"""Pull UI text out of Showrunner's web JS: string literals and template literals,
split on HTML tags, with ${...} turned into {*}. The list is noisy: translators drop what is not UI text.

Usage: python tools/extract_showrunner_strings.py <WanGP>/plugins/showrunner/web/js/*.js > showrunner_strings.json"""
import json, re, sys, pathlib

def literals(src):
    i, n = 0, len(src)
    out = []
    while i < n:
        c = src[i]
        if src.startswith('//', i):
            j = src.find('\n', i); i = n if j < 0 else j; continue
        if src.startswith('/*', i):
            j = src.find('*/', i + 2); i = n if j < 0 else j + 2; continue
        if c in '\'"':
            j = i + 1; buf = []
            while j < n and src[j] != c:
                if src[j] == '\\': buf.append(src[j + 1] if j + 1 < n else ''); j += 2; continue
                if src[j] == '\n': break
                buf.append(src[j]); j += 1
            out.append(''.join(buf)); i = j + 1; continue
        if c == '`':
            text, i = template(src, i + 1, out)
            out.append(text); continue
        i += 1
    return out

def template(src, i, out):
    n = len(src); buf = []
    while i < n:
        c = src[i]
        if c == '\\': buf.append(src[i + 1] if i + 1 < n else ''); i += 2; continue
        if c == '`': return ''.join(buf), i + 1
        if src.startswith('${', i):
            depth = 1; j = i + 2; start = j
            while j < n and depth:
                if src[j] == '`':
                    t, j = template(src, j + 1, out); out.append(t); continue
                if src[j] in '\'"':
                    q = src[j]; k = j + 1; sb = []
                    while k < n and src[k] != q:
                        if src[k] == '\\': k += 2; continue
                        sb.append(src[k]); k += 1
                    out.append(''.join(sb)); j = k + 1; continue
                if src[j] == '{': depth += 1
                elif src[j] == '}': depth -= 1
                j += 1
            buf.append('\x00'); i = j; continue
        buf.append(c); i += 1
    return ''.join(buf), i

ATTR = re.compile(r'(?:title|placeholder|aria-label)="([^"]*)"')
def pieces(text):
    for m in ATTR.finditer(text): yield m.group(1)
    for part in re.split(r'<[^>]*>', text):
        yield part

CODEY = re.compile(r'[;{}=]|=>|\bfunction\b|\.js\b|^[a-z0-9_\-\.:/#]+$|^[a-z]+(-[a-z]+)+$|^[A-Z_]+$')
def keep(t):
    if not re.search(r'[A-Za-z]{2}', t) or len(t) > 200: return False
    if CODEY.search(t): return False
    if t.count('\x00') > 3: return False
    if not (' ' in t or t[:1].isupper()): return False
    return True

found = set()
for f in sys.argv[1:]:
    for lit in literals(pathlib.Path(f).read_text(encoding='utf-8')):
        for p in pieces(lit):
            t = re.sub(r'\s+', ' ', p).strip()
            if not keep(t): continue
            found.add(t.replace('\x00', '{*}'))
            # A leading/trailing ${...} is usually an icon, a separate element at run time.
            bare = re.sub(r'^\x00\s*|\s*\x00$', '', t)
            if bare != t and keep(bare): found.add(bare.replace('\x00', '{*}'))
json.dump(sorted(found), sys.stdout, ensure_ascii=False, indent=0)
