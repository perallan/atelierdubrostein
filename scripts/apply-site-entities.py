#!/usr/bin/env python3
"""Write the shared schema.org entities into the hand-maintained pages.

The homepage and Roads are not generated. This replaces only their shared
Organization, Brand and WebSite nodes and keeps every page-specific node.
Product pages receive the same nodes from build-products.py.
"""
import json
import re
from pathlib import Path
from site_entities import with_site_entities

ROOT = Path(__file__).resolve().parents[1]
PATTERN = re.compile(r'(<script type="application/ld\+json">)(.*?)(</script>)', re.S)

for relative in ('index.html', 'roads/index.html'):
    path = ROOT / relative
    source = path.read_text()
    match = PATTERN.search(source)
    if not match:
        raise SystemExit('No JSON-LD block in ' + relative)
    data = json.loads(match.group(2))
    data['@graph'] = with_site_entities(data['@graph'])
    body = json.dumps(data, ensure_ascii=False, indent=2).replace('<', '\\u003c')
    block = match.group(1) + '\n' + '\n'.join('    ' + line for line in body.splitlines()) + '\n  ' + match.group(3)
    path.write_text(source[:match.start()] + block + source[match.end():])
    print('Updated shared JSON-LD entities: /' + relative.replace('index.html', ''))
