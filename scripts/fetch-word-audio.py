#!/usr/bin/env python3
"""Download existing dictionary recordings for the course's exact word entries.

No text-to-speech services or generated audio are used. Source links and missing
entries are retained so partial coverage is explicit.
"""
import concurrent.futures
import html
import json
from pathlib import Path
import re
import subprocess
import urllib.request

ROOT = Path(__file__).resolve().parent.parent
OUTPUT = ROOT / 'public/pronunciation/words'
MANIFEST = ROOT / 'lib/word-audio.json'
MISSING = ROOT / 'sources/root-affixes/word-audio-missing.json'
UA = {'User-Agent': 'Mozilla/5.0'}
# IDs observed on the exact entry's pronunciation link, not guessed filenames.
# Official URL construction: https://dictionaryapi.com/products/json#sec-2.prs
MW_RECORDINGS = {'oncocyte': ('o', 'onkoc01m'), 'meningitic': ('m', 'mening06')}

def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=25) as response:
        return response.read(), response.headers.get('Content-Type', ''), response.url

def clean(text):
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]*>', '', text))).strip()

def fetch_cambridge(item):
    word = item['term']
    page = 'https://dictionary.cambridge.org/us/pronunciation/english/' + urllib.parse.quote(word)
    try:
        body, content_type, final_url = get(page)
        markup = body.decode()
        heading = re.search(r'<h1[^>]*>(.*?)</h1>', markup, re.S)
        if not heading:
            return item['id'], None, 'Cambridge pronunciation heading unavailable'
        term = clean(heading.group(1)).removeprefix('English pronunciation of ').strip()
        if term.casefold() != word.casefold():
            return item['id'], None, f'Cambridge heading mismatch: {term}'
        urls = re.findall(r'<source\b[^>]*\btype="audio/mpeg"[^>]*\bsrc="([^"]+)"', markup)
        sources = [(u, 'US') for u in urls if '/us_pron/' in u]
        sources += [(u, 'UK') for u in urls if '/uk_pron/' in u]
        if not sources:
            return item['id'], None, 'Cambridge exact entry has no recorded pronunciation'
        path, accent = sources[0]
        audio_url = urllib.parse.urljoin(final_url, html.unescape(path))
        data, mime, _ = get(audio_url)
        if 'audio/' not in mime or len(data) < 300 or not (data[:3] == b'ID3' or data[0] == 0xff):
            return item['id'], None, f'Invalid audio response: {mime}, {len(data)} bytes'
        filename = item['id'] + '.mp3'
        (OUTPUT / filename).write_bytes(data)
        return item['id'], {
            'src': '/pronunciation/words/' + filename,
            'sourceUrl': final_url,
            'sourceName': 'Cambridge Dictionary',
            'accent': accent,
            'headword': term,
            'audioUrl': audio_url,
        }, None
    except Exception as error:
        return item['id'], None, str(error)

def fetch_howjsay(item):
    word = item['term']
    page = 'https://howjsay.com/search.php?word=' + urllib.parse.quote(word)
    try:
        body, _, final_url = get(page)
        markup = body.decode()
        matches = []
        for attributes, contents in re.findall(r'<audio\b([^>]*)>(.*?)</audio>', markup, re.S):
            label = re.search(r'aria-label=["\']([^"\']+)', attributes)
            if label and html.unescape(label.group(1)).casefold() == 'pronounce ' + word.casefold():
                matches += re.findall(r'<source\b[^>]*\bsrc=["\']([^"\']+\.mp3)', contents)
        if not matches:
            return item['id'], None, 'Howjsay has no exact-headword audio element'
        audio_url = urllib.parse.urljoin(final_url, html.unescape(matches[0]))
        data, mime, _ = get(audio_url)
        if 'audio/' not in mime or len(data) < 300 or not (data[:3] == b'ID3' or data[0] == 0xff):
            return item['id'], None, f'Invalid audio response: {mime}, {len(data)} bytes'
        filename = item['id'] + '.mp3'
        (OUTPUT / filename).write_bytes(data)
        return item['id'], {
            'src': '/pronunciation/words/' + filename,
            'sourceUrl': final_url,
            'sourceName': 'Howjsay',
            'accent': 'UK',
            'headword': word,
            'audioUrl': audio_url,
            'recordingInfoUrl': 'https://howjsay.com/notes',
        }, None
    except Exception as error:
        return item['id'], None, str(error)

def fetch_known_merriam_webster(item):
    word = item['term']
    if word not in MW_RECORDINGS:
        return item['id'], None, 'No verified Merriam-Webster recording ID'
    directory, audio_id = MW_RECORDINGS[word]
    audio_url = f'https://media.merriam-webster.com/audio/prons/en/us/mp3/{directory}/{audio_id}.mp3'
    try:
        data, mime, _ = get(audio_url)
        if 'audio/' not in mime or len(data) < 300 or not (data[:3] == b'ID3' or data[0] == 0xff):
            return item['id'], None, 'Invalid Merriam-Webster audio response'
        filename = item['id'] + '.mp3'
        (OUTPUT / filename).write_bytes(data)
        return item['id'], {
            'src': '/pronunciation/words/' + filename,
            'sourceUrl': 'https://www.merriam-webster.com/medical/' + word,
            'sourceName': 'Merriam-Webster Medical', 'accent': 'US',
            'headword': word, 'audioUrl': audio_url,
        }, None
    except Exception as error:
        return item['id'], None, str(error)

def save_json(path, data):
    temporary = path.with_suffix(path.suffix + '.next')
    temporary.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n')
    temporary.replace(path)

def main():
    OUTPUT.mkdir(parents=True, exist_ok=True)
    MISSING.parent.mkdir(parents=True, exist_ok=True)
    terms = json.loads(subprocess.check_output([
        str(ROOT / 'node_modules/.bin/tsx'), '-e',
        "import {rootItems} from './lib/roots-catalog.ts'; console.log(JSON.stringify(rootItems.filter(i=>i.kind==='word').map(i=>({id:i.id,term:i.term}))))",
    ], cwd=ROOT, text=True))
    manifest = json.loads(MANIFEST.read_text()) if MANIFEST.exists() else {}
    missing = json.loads(MISSING.read_text()) if MISSING.exists() else {}
    pending = [item for item in terms if item['id'] not in manifest]
    def fetch_recording(item):
        if item['id'] not in missing:
            result = fetch_cambridge(item)
            if result[1]:
                return result
            reason = result[2]
        else:
            reason = missing[item['id']]
        result = fetch_howjsay(item)
        if result[1]:
            return result
        reason += '; ' + result[2]
        result = fetch_known_merriam_webster(item)
        return result if result[1] else (item['id'], None, reason + '; ' + result[2])
    with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
        for index, (item_id, entry, error) in enumerate(pool.map(fetch_recording, pending), 1):
            if entry:
                manifest[item_id] = entry
                missing.pop(item_id, None)
            else:
                missing[item_id] = error
            if index % 10 == 0 or index == len(pending):
                print(f'{index}/{len(pending)} checked; {len(manifest)} recorded audio; {len(missing)} missing', flush=True)
                save_json(MANIFEST, manifest)
                save_json(MISSING, missing)

if __name__ == '__main__':
    main()
