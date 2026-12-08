"""Snapshot or verify the production DB without displaying private account data."""
import collections
import datetime
import hashlib
import json
import os
from pathlib import Path
import sqlite3
import sys

DB = '/var/lib/shuaci/notebook.sqlite'

def connect(path):
    return sqlite3.connect('file:' + str(path) + '?mode=ro', uri=True)

def digest(value):
    return hashlib.sha256(value.encode()).hexdigest()

def state(db, table):
    revision, payload = db.execute('SELECT revision,payload FROM ' + table + ' WHERE id=1').fetchone()
    return revision, payload, json.loads(payload)

def summary(db):
    result = {'at': datetime.datetime.now(datetime.timezone.utc).isoformat(), 'tables': {}}
    for table in ['notebook', 'cet_state']:
        revision, payload, value = state(db, table)
        item = {'revision': revision, 'sha256': digest(payload)}
        if table == 'cet_state':
            answered = {e['taskId'] for e in value['events']}
            item.update(answers=len(value['events']), cards=len(value['cards']), sessions=len(value['sessions']), personalNotes=sum(bool(n['text'].strip()) for n in value.get('personalNotes', {}).values()),
                        lastAnswer=value['events'][-1]['at'] if value['events'] else None,
                        testedBySkill={skill: len({e['wordId'] for e in value['events'] if e['skill'] == skill}) for skill in ['reading', 'production', 'spelling']},
                        unfinishedSessions=[{'kind': s['kind'], 'answered': sum(t['id'] in answered for t in s['tasks']), 'total': len(s['tasks'])} for s in value['sessions'] if any(t['id'] not in answered for t in s['tasks'])])
        else:
            item.update(words=len(value.get('words', [])), answers=len(value.get('events', [])))
        result['tables'][table] = item
    return result

def save_json(path, value):
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + '\n')
    os.chmod(path, 0o600)

mode, location = sys.argv[1:3]
path = Path(location)
assert any(str(path).startswith('/var/backups/'+name+'/') for name in ['shuaci-stage-lessons-20261127','shuaci-personal-notes-20261127','shuaci-notes-context-20261127','shuaci-reading-context-20261127','shuaci-word-families-20261127','shuaci-coach-format-20261127','shuaci-coach-format-20261130','shuaci-coach-context-20261130','shuaci-response-speed-20261201','shuaci-xhs-50-20261207','shuaci-xhs-50-review-20261207','shuaci-exam-priority-20261208','shuaci-paper2-priority-20261208'])
if mode == 'snapshot':
    assert not path.exists()
    db = connect(DB)
    copy = sqlite3.connect(path)
    os.chmod(path, 0o600)
    db.backup(copy)
    assert copy.execute('PRAGMA integrity_check').fetchone()[0] == 'ok'
    result = summary(copy)
    copy.close()
    db.close()
    save_json(path.with_suffix('.json'), result)
    print(json.dumps(result, ensure_ascii=False, indent=2))
elif mode == 'verify':
    before, after = connect(path), connect(DB)
    after.execute('BEGIN')
    assert after.execute('PRAGMA integrity_check').fetchone()[0] == 'ok'
    old_revision, old_payload, old = state(before, 'cet_state')
    revision, payload, new = state(after, 'cet_state')
    assert revision >= old_revision and new['epoch'] == old['epoch']
    if revision == old_revision:
        assert new.get('stage') == old.get('stage'), 'Existing review stage changed during release'
    events = {e['id']: e for e in new['events']}
    assert all(events.get(e['id']) == e for e in old['events']), 'An existing answer changed or disappeared'
    assert set(old['cards']) <= set(new['cards']), 'An existing ability card disappeared'
    prior_ids = {e['id'] for e in old['events']}
    changed_keys = {e['wordId'] + '::' + e['skill'] for e in new['events'] if e['id'] not in prior_ids}
    assert all(new['cards'][key] == value for key, value in old['cards'].items() if key not in changed_keys)
    assert old['settings'] == new['settings'], 'Learning settings changed during release'
    assert all(key in new.get('personalNotes', {}) and new['personalNotes'][key]['version'] >= note['version'] for key, note in old.get('personalNotes', {}).items()), 'A personal note disappeared or moved backwards'
    assert state(before, 'notebook')[1] == state(after, 'notebook')[1], 'General notebook changed during release'
    assert before.execute('SELECT * FROM auth_owner').fetchall() == after.execute('SELECT * FROM auth_owner').fetchall(), 'Account credentials changed'
    old_coach = before.execute("SELECT id,payload FROM cet_ai_requests WHERE status='complete'").fetchall()
    new_coach = dict(after.execute("SELECT id,payload FROM cet_ai_requests WHERE status='complete'").fetchall())
    assert all(new_coach.get(key) == value for key, value in old_coach), 'An existing coach reply changed or disappeared'
    old_answered = {e['taskId'] for e in old['events']}
    sessions = {s['id']: s for s in new['sessions']}
    for session in old['sessions']:
        if any(t['id'] not in old_answered for t in session['tasks']):
            assert session['id'] in sessions
            assert sessions[session['id']]['tasks'] == session['tasks'], 'An unfinished queue was replaced'
    result = summary(after)
    result.update(passed=True, previousAnswersPreserved=len(old['events']), previousCardsPreserved=len(old['cards']),
                  payloadUnchanged=payload == old_payload, accountUnchanged=True, unfinishedQueuesPreserved=True, previousCoachRepliesPreserved=len(old_coach))
    after.close()
    before.close()
    save_json(path.parent / 'verification-after.json', result)
    print(json.dumps(result, ensure_ascii=False, indent=2))
else:
    raise SystemExit('Unknown operation')
