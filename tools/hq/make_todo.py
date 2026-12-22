#!/usr/bin/env python3
"""Builds control/todo.json for Daraja HQ's Today list.
Reads control/apps.json (cards waiting on Jerry) and control/hq_manual.json (what the Store Manager chat holds by hand).
Run from the repo root:  python3 -I tools/hq/make_todo.py
"""
import json, datetime, sys, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
today = datetime.date.fromisoformat(sys.argv[1]) if len(sys.argv) > 1 else datetime.date.today()
apps = json.load(open(R/'control/apps.json', encoding='utf-8')); apps = apps['apps'] if isinstance(apps, dict) else apps
man = json.load(open(R/'control/hq_manual.json', encoding='utf-8'))
def chat(c): return ('https://claude.ai/code/' + c) if c and c.startswith('session_') else (c or '')
def age(a):
    try: return (today - datetime.date.fromisoformat(a.get('touched'))).days
    except Exception: return None
def keep(x):
    u = x.get('until'); return (not u) or datetime.date.fromisoformat(u) >= today
items = []
for a in apps:
    st = a.get('status')
    if st not in ('needs', 'review'): continue
    o = man['overrides'].get(a['name'], {})
    if a['name'] == 'Zuri System': continue          # the tester pack chat's, shown under "moving"
    n = age(a)
    nxt = o.get('next') or ('Have a look when you have a minute, then tell its chat if anything is off.' if st == 'review' else (a.get('next') or '')[:160])
    items.append({'id': a['name'], 'p': o.get('p', 1 if st == 'needs' else 3), 'title': o.get('title') or (a['name'] + (': waiting on you' if st == 'needs' else ': ready for a look')),
                  'next': nxt, 'test': o.get('test',''), 'age': n, 'app': a.get('url') or '', 'chat': chat(a.get('chat'))})
for i, x in enumerate(man.get('extra', [])):
    if keep(x): items.append({'id': 'x%d' % i, 'p': x.get('p', 3), 'title': x['title'], 'next': x['next'], 'age': None, 'app': '', 'chat': ''})
items.sort(key=lambda r: (r['p'], -(r['age'] or 0)))
moving = [m for m in man.get('moving', []) if keep(m)]
done = [d for d in man.get('done', []) if (today - datetime.date.fromisoformat(d['on'])).days <= 14]
n1 = sum(1 for r in items if r['p'] == 1)
head = ('%d thing%s need%s you first' % (n1, '' if n1 == 1 else 's', 's' if n1 == 1 else '')) if n1 else 'Nothing urgent. A few things to look at when you can'
out = {'updated': today.isoformat(), 'headline': head, 'items': items, 'moving': moving, 'done': done}
json.dump(out, open(R/'control/todo.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(head, '|', len(items), 'items |', len(moving), 'moving |', len(done), 'done')
