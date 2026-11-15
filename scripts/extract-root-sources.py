"""Read only the requested PPTX sources; materialize auditable text/table extracts."""
import json, pathlib, posixpath, zipfile, xml.etree.ElementTree as ET

ROOT = pathlib.Path(__file__).resolve().parents[1]
NS = {'a': 'http://schemas.openxmlformats.org/drawingml/2006/main', 'p': 'http://schemas.openxmlformats.org/presentationml/2006/main'}
def text(element):
    return '\n'.join(''.join(t.text or '' for t in p.findall('.//a:t', NS)) for p in element.findall('.//a:p', NS)).strip()

result = []
for unit in (3, 4):
    source = ROOT / f'sources/root-affixes/Unit{unit}.pptx'
    if not source.exists():
        print(f'Skipped missing {source.name}')
        continue
    with zipfile.ZipFile(source) as archive:
        rels = {r.attrib['Id']:posixpath.normpath('ppt/'+r.attrib['Target']) for r in ET.fromstring(archive.read('ppt/_rels/presentation.xml.rels'))}
        slides = ET.fromstring(archive.read('ppt/presentation.xml')).findall('p:sldIdLst/p:sldId', NS)
        preview = 0
        for page, node in enumerate(slides, 1):
            path = rels[node.attrib['{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id']]
            slide = ET.fromstring(archive.read(path))
            hidden = slide.attrib.get('show') == '0'
            if not hidden: preview += 1
            tables = [[[text(cell) for cell in row.findall('a:tc',NS)] for row in table.findall('a:tr',NS)] for table in slide.findall('.//a:tbl',NS)]
            result.append({'unit':unit,'page':page,'preview':None if hidden else preview,'text':text(slide),'tables':tables})
            if tables and any(t and t[0] == ['Medical Term','Breakdown','Meaning'] for t in tables):
                print(unit, page, preview, text(slide).split('\n')[0])
(ROOT/'sources/root-affixes/slides.json').write_text(json.dumps(result, ensure_ascii=False, indent=2)+'\n')
