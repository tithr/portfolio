# copia os termos e a política do app para as páginas do site, para os dois textos serem sempre iguais.
# Uso: python3 tools/legal-do-app.py <pasta do app>/nevy/Features/Legal
import re, sys, html
base = sys.argv[1].rstrip('/') + '/'
pt, en = open(base + 'LegalDocuments.swift').read(), open(base + 'LegalDocumentsEnglish.swift').read()
V = {'LegalInfo.' + k: v for k, v in re.findall(r'static let (\w+) = "([^"]*)"', pt)}
V['LegalInfo.minimumAge'] = re.search(r'minimumAge = (\d+)', pt)[1]
fill = lambda t: re.sub(r'\\\(([\w.]+)\)', lambda k: V[k[1]], t).replace('\\"', '"')
def sections(src, name):
    i = src.index('static let ' + name + ':'); i = src.index('= [', i) + 3; s = src[i:src.index('\n    ]\n', i)]
    out = [(fill(m[1]), fill('\n'.join(l.strip() for l in m[2].split('\n')))) for m in re.finditer(r'title: "((?:[^"\\]|\\.)*)",\s*body: """\n(.*?)\n\s*"""', s, re.S)]
    assert len(out) == s.count('LegalSection('); return out
def render(ss):
    h = []
    for title, body in ss:
        h.append('<h2>%s</h2>' % html.escape(title, False)); ul = False
        for l in body.split('\n'):
            if l.startswith('•') != ul: ul = not ul; h.append('<ul>' if ul else '</ul>')
            if l: h.append(('<li>%s</li>' if ul else '<p>%s</p>') % html.escape(l.lstrip('•').strip(), False))
        if ul: h.append('</ul>')
    mail = V['LegalInfo.contact']; return '\n          '.join(h).replace(mail, '<a href="mailto:%s">%s</a>' % (mail, mail))
for page, a, b in (('nevy-privacidade.html', 'privacySections', 'privacySectionsEnglish'), ('nevy-termos.html', 'termsSections', 'termsSectionsEnglish')):
    s = open(page).read()
    for cls, src, name in (('legal-pt', pt, a), ('legal-en', en, b)):
        s, n = re.subn(r'(<div class="%s"[^>]*>).*?(\n        </div>)' % cls, lambda m: m[1] + '\n          ' + render(sections(src, name)) + m[2], s, flags=re.S); assert n == 1
    open(page, 'w').write(s)
d = re.search(r'year: (\d+), month: (\d+), day: (\d+)', pt); y, m, day = map(int, d.groups())
PT = 'janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro'.split(); EN = 'January February March April May June July August September October November December'.split()
for page in ('nevy-privacidade.html', 'nevy-termos.html'):
    s = open(page).read(); s, n = re.subn(r'versão [\d.]+, de [^.]*\.', 'versão %s, de %d de %s de %d.' % (V['LegalInfo.version'], day, PT[m - 1], y), s); assert n == 1; open(page, 'w').write(s)
s = open('i18n-en.js').read(); s, n = re.subn(r"version [\d.]+, \w+ \d+, \d+\.", 'version %s, %s %d, %d.' % (V['LegalInfo.version'], EN[m - 1], day, y), s); assert n == 1; open('i18n-en.js', 'w').write(s)
