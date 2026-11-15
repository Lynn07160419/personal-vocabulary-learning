"""Fetch existing dictionary recordings; never synthesize or guess audio URLs."""
import concurrent.futures, html, json, pathlib, re, urllib.request, urllib.parse

root = pathlib.Path(__file__).resolve().parents[1]
groups = json.loads((root / 'lib/roots-source.json').read_text())['groups']
cache = root / 'sources/root-affixes/root-audio-pages'
out = root / 'public/pronunciation/roots'
cache.mkdir(parents=True, exist_ok=True)
out.mkdir(parents=True, exist_ok=True)

def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent':'Mozilla/5.0'}), timeout=25) as response:
        return response.read(), response.headers.get('Content-Type', '')

def fetch(group):
    slug = group['form'].replace('/', '').strip('-')
    url = 'https://dictionary.cambridge.org/us/pronunciation/english/' + slug
    try:
        page, _ = get(url)
        text = page.decode()
        (cache / (group['id']+'.html')).write_bytes(page)
        heading = re.search(r'<h1\b[^>]*>(.*?)</h1>', text, re.S)
        term = re.search(r'<b\b[^>]*>(.*?)</b>', heading[1], re.S) if heading else None
        term = html.unescape(re.sub('<[^>]+>', '', term[1])).strip() if term else ''
        sources = re.findall(r'<source[^>]+src="([^"]+\.mp3)"', text)
        audio = next((s for s in sources if '/us_pron/' in s), None) or next((s for s in sources if '/uk_pron/' in s), None)
        if term.strip('-').lower() != slug.lower() or not (term.startswith('-') or term.endswith('-')) or not audio:
            return group['id'], None, {'headword':term, 'sourceUrl':url, 'reason':'No matching affix recording on page', 'audioFound':bool(audio)}
        audio_url = urllib.parse.urljoin(url, audio)
        data, content_type = get(audio_url)
        if 'audio/' not in content_type or len(data)<500:
            raise ValueError('Not a usable audio file: '+content_type)
        filename = group['id']+'.mp3'
        (out/filename).write_bytes(data)
        return group['id'], {'src':'/pronunciation/roots/'+filename,'sourceUrl':url,'sourceName':'Cambridge Dictionary','accent':'US' if '/us_pron/' in audio else 'UK','headword':term,'remoteUrl':audio_url}, None
    except Exception as exc:
        return group['id'], None, {'sourceUrl':url,'reason':str(exc)}

manifest, missing = {}, {}
with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
    for item_id, audio, issue in pool.map(fetch, groups):
        if audio: manifest[item_id] = audio
        else: missing[item_id] = issue
        print(item_id, 'OK' if audio else issue, flush=True)
(root/'lib/root-audio.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
(root/'sources/root-affixes/root-audio-missing.json').write_text(json.dumps(missing,ensure_ascii=False,indent=2)+'\n')
print('Recordings:', len(manifest), '/', len(groups), flush=True)
