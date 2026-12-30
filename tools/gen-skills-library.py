import json, re, pathlib, sys
root = pathlib.Path(sys.argv[1])
mkt = json.loads((root/'.claude-plugin/marketplace.json').read_text())
packs = {p['source'].split('/')[-1]: {'name': p['name'], 'category': p['category'], 'description': p['description']} for p in mkt['plugins']}
def plain(t):
    t = re.sub(r'\[([^\]]+)\]\([^)]+\)', r'\1', t)
    return t.replace('**', '').replace('`', '').replace('\n', ' ').strip()

out = []
for f in sorted(root.glob('plugins/*/skills/*/SKILL.md')):
    t = f.read_text()
    m = re.match(r'^---\n(.*?)\n---\n(.*)$', t, re.S)
    fm, body = m.group(1), m.group(2)
    name = re.search(r'^name:\s*"?([^"\n]+)"?', fm, re.M).group(1).strip()
    desc = re.search(r'^description:\s*"(.*)"\s*$', fm, re.M)
    desc = desc.group(1) if desc else re.search(r'^description:\s*(.+)$', fm, re.M).group(1)
    desc = desc.replace('\\"', '"')
    h1 = re.search(r'^# (.+)$', body, re.M)
    paras = [p.strip() for p in re.split(r'\n\s*\n', body) if p.strip() and not p.strip().startswith(('#', '```', '|', '-', '*', '>', '1.'))]
    lead = paras[0] if paras else ''
    heads = [h.strip() for h in re.findall(r'^## (.+)$', body, re.M) if '<' not in h][:8]
    files = sorted(str(p.relative_to(f.parent)) for p in f.parent.rglob('*') if p.is_file() and p.name != 'SKILL.md')
    pack_dir = f.parts[-4]
    out.append({
        'slug': name, 'title': h1.group(1).strip() if h1 else name,
        'description': plain(desc), 'lead': plain(lead),
        'pack': packs[pack_dir]['name'], 'category': packs[pack_dir]['category'],
        'path': str(f.parent.relative_to(root)), 'sections': [plain(h) for h in heads], 'files': files[:12],
    })
print(len(out), file=sys.stderr)
pk = [{'name': v['name'], 'category': v['category'], 'description': v['description']} for v in packs.values()]
ts = ('/*\n * The SkillStack library, generated from aliazam1291/skillstack (main, 2026-12-21)\n'
      ' * by reading each SKILL.md frontmatter, its first heading, its first paragraph\n'
      ' * and its section headings. Regenerate rather than edit by hand:\n'
      ' *   python3 tools/gen-skills-library.py ../skillstack > src/content/skills-library.ts\n */\n'
      'export type LibrarySkill = { slug: string; title: string; description: string; lead: string; pack: string; category: string; path: string; sections: string[]; files: string[] };\n'
      'export type SkillPack = { name: string; category: string; description: string };\n\n'
      'export const skillstackRepo = "https://github.com/aliazam1291/skillstack";\n'
      f'export const skillPacks: SkillPack[] = {json.dumps(pk, ensure_ascii=False, indent=2)};\n\n'
      f'export const librarySkills: LibrarySkill[] = {json.dumps(out, ensure_ascii=False, indent=2)};\n')
print(ts)
