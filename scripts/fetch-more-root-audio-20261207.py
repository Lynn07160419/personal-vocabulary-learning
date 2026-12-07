"""Fetch individually checked recordings for the user's private learning site.

Every source is looked up on its original dictionary page or official API.  The
notes distinguish the two same-root standalone words from recordings labelled
as affixes.  Existing files and the study database are never touched.
"""
import html
import json
import pathlib
import re
import urllib.parse
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parents[1]
HEADERS = {"User-Agent": "PersonalVocabularyStudy/1.0 (private educational use)"}


def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=HEADERS), timeout=25) as response:
        return response.read(), response.headers.get("Content-Type", "")


def plain(value):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", value))).strip()


def commons(headword, recorded_file, note=None):
    page_url = "https://en.wiktionary.org/wiki/" + urllib.parse.quote(headword, safe="-")
    page = get(page_url)[0].decode()
    english = re.search(r'<h2[^>]*id="English"', page)
    if not english:
        raise ValueError(f"English entry missing: {headword}")
    next_language = re.search(r"<h2\b", page[english.end():])
    section = page[english.start():english.end()+next_language.start() if next_language else len(page)]
    for attributes, body in re.findall(r"<audio\b([^>]*)>(.*?)</audio>", section, re.S):
        title = re.search(r'data-mwtitle="([^"]+)"', attributes)
        source = re.search(r'<source\b[^>]*src="([^"]+\.mp3)"', body)
        if title and html.unescape(title[1]) == recorded_file and source:
            audio_url = "https:" + html.unescape(source[1])
            break
    else:
        raise ValueError(f"Expected recording not linked from English entry: {headword}")
    params = urllib.parse.urlencode({"action": "query", "titles": "File:" + recorded_file,
        "prop": "imageinfo", "iiprop": "url|extmetadata", "format": "json"})
    record = next(iter(json.loads(get("https://commons.wikimedia.org/w/api.php?" + params)[0])["query"]["pages"].values()))["imageinfo"][0]
    metadata = record["extmetadata"]
    license_name = metadata["LicenseShortName"]["value"]
    if license_name not in ("CC BY-SA 4.0", "CC BY 4.0", "CC0"):
        raise ValueError("Unexpected recording licence")
    entry = {"sourceUrl": page_url, "sourceName": "Lingua Libre / Wikimedia Commons",
        "accent": "English", "headword": headword, "audioUrl": audio_url,
        "attribution": plain(metadata["Artist"]["value"]) + "; " + license_name,
        "license": license_name, "licenseUrl": metadata.get("LicenseUrl", {}).get("value", ""),
        "assetSourceUrl": record["descriptionurl"]}
    if note:
        entry["note"] = note
    return entry


def cambridge(page, headword, note=None):
    url = "https://dictionary.cambridge.org/us/pronunciation/english/" + page
    content = get(url)[0].decode()
    for section in re.split(r'<div class="term-block [^"]*">', content)[1:]:
        heading = re.search(r"<h2[^>]*>(.*?)</h2>", section, re.S)
        if heading and plain(heading[1]) == headword:
            american = re.search(r'data-pron-region="US".*?<source type="audio/mpeg" src="([^"]+)"', section, re.S)
            if not american:
                raise ValueError(f"US recording missing: {headword}")
            entry = {"sourceUrl": url, "sourceName": "Cambridge Dictionary", "accent": "US",
                "headword": headword, "audioUrl": urllib.parse.urljoin(url, html.unescape(american[1]))}
            if note:
                entry["note"] = note
            return entry
    raise ValueError(f"Dictionary headword missing: {headword}")


def nci_blast():
    url = "https://www.cancer.gov/publications/dictionaries/cancer-terms/def/blast"
    data = json.loads(get("https://webapis.cancer.gov/glossary/v1/Terms/cancer.gov/Patient/en/blast")[0])
    if data["termName"] != "blast" or not data["pronunciation"]["audio"].startswith("https://nci-media.cancer.gov/"):
        raise ValueError("Unexpected medical dictionary entry")
    return {"sourceUrl": url, "sourceName": "美国国家癌症研究所医学词典", "accent": "US",
        "headword": "blast", "audioUrl": data["pronunciation"]["audio"],
        "note": "录音词头为医学名词 blast（幼稚血细胞），与词缀 -blast 同音、同源。"}


entries = {
    "root-cardio": commons("cardio-", "LL-Q1860_(eng)-Vealhurl-cardio.wav"),
    "root-hemo": commons("haemo-", "LL-Q1860_(eng)-Vealhurl-haemo-.wav",
        "录音为英式拼写 haemo-；课件中的 hem/o 与 hemo- 对应。"),
    "root-con": cambridge("con", "con-"),
    "root-pan": cambridge("pan", "pan-"),
    "root-blast": nci_blast(),
    "root-genesis": cambridge("genesis", "genesis",
        "录音词头为同源单词 genesis；词缀 -genesis 在完整单词中的重音可能发生变化。"),
    "root-peri": cambridge("peri", "peri-"),
    "root-nephro": cambridge("nephro", "nephro-"),
    "root-chemo": cambridge("chemo", "chemo",
        "录音词头为同源单词 chemo；chem/o 在不同完整单词中也可能有其他读音。"),
    "root-therapy": cambridge("therapy", "therapy",
        "录音词头为同源单词 therapy，与词缀 -therapy 同音。"),
    "root-tic": cambridge("tic", "tic",
        "录音词头为同音词 tic，对应词缀 -tic 的 /tɪk/ 读音。"),
    "root-cyte": cambridge("site", "site",
        "录音词头为同音词 site，对应词缀 -cyte 的 /saɪt/ 读音。"),
    "root-syn": cambridge("sin", "sin",
        "录音词头为同音词 sin，对应词缀 syn- 的 /sɪn/ 读音。"),
}

# Validate every download before writing any of them.
downloaded = {}
for item_id, entry in entries.items():
    audio, mime = get(entry["audioUrl"])
    if "audio/" not in mime or len(audio) < 500 or not (audio.startswith(b"ID3") or audio[0] == 0xff):
        raise ValueError(f"Invalid audio for {item_id}: {mime}, {len(audio)} bytes")
    downloaded[item_id] = audio

for item_id, entry in entries.items():
    filename = item_id + ".mp3"
    destination = ROOT / "public/pronunciation/roots" / filename
    if destination.exists():
        if destination.read_bytes() != downloaded[item_id]:
            raise FileExistsError(f"Refusing to replace different audio: {destination}")
    else:
        destination.write_bytes(downloaded[item_id])
    entry["src"] = "/pronunciation/roots/" + filename

(ROOT / "lib/root-audio-more-20261207.json").write_text(json.dumps(entries, ensure_ascii=False, indent=2) + "\n")
missing_path = ROOT / "sources/root-affixes/audio-56-affixes-missing.json"
if missing_path.exists():
    missing = json.loads(missing_path.read_text())
    for item_id in entries:
        missing.pop(item_id, None)
    missing_path.write_text(json.dumps(missing, ensure_ascii=False, indent=2) + "\n")
print("Added:", ", ".join(entries))
