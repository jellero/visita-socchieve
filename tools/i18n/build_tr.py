"""Crea stories.<lang>.js: stessa struttura delle storie, testi tradotti. Abbinamento per inizio frase (chiave più lunga)."""
import json, sys, os
site = sys.argv[1]; langs = sys.argv[2:]
here = os.path.dirname(os.path.abspath(__file__))
s = open(os.path.join(site, 'stories.js'), encoding='utf-8').read()
pre = 'window.VS_STORIES = '; D = json.loads(s[s.index(pre) + len(pre):s.rindex(';')])
for lg in langs:
    tr = json.load(open(os.path.join(here, f'tr_{lg}.json'), encoding='utf-8'))
    keys = sorted(tr, key=len, reverse=True); miss = []; used = set()
    def t(x):
        if not x or not x.strip(): return x
        for k in keys:
            if x.strip().startswith(k): used.add(k); return tr[k]
        miss.append(x[:70]); return x
    out = {}
    for id, S in D.items():
        out[id] = {'s': [{'h': t(st.get('h', '')), 'b': [
            {'p': t(b['p'])} if 'p' in b else {'alt': t(b.get('alt', ''))} if 'img' in b else
            {'box': {k: t(v) if k in ('k', 'h', 'p', 'lt') else v for k, v in b['box'].items()}} if 'box' in b else {}
            for b in st['b']]} for st in S['s']]}
    print(lg, 'mancanti:', len(miss)); [print('   ', m) for m in dict.fromkeys(miss)]
    unused = [k for k in tr if k not in used]
    if unused: print('  chiavi non usate:', unused)
    open(os.path.join(site, f'stories.{lg}.js'), 'w', encoding='utf-8', newline='\n').write(
        f'/* Traduzione dei racconti dei Percorsi di pietre ({lg}). Rigenerare se cambia stories.js. */\n(window.VS_STORIES_I18N = window.VS_STORIES_I18N || {{}}).{lg} = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')

    pg = json.load(open(os.path.join(here, f'pani_{lg}.json'), encoding='utf-8'))
    with open(os.path.join(site, f'stories.{lg}.js'), 'a', encoding='utf-8', newline=chr(10)) as f:
        f.write(f'(window.VS_PAGES_I18N = window.VS_PAGES_I18N || {{}}).{lg} = {{ pani: ' + json.dumps(pg, ensure_ascii=False, separators=(',', ':')) + ' };' + chr(10))
