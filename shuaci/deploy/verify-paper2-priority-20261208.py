"""Verify the release using its isolated throwaway database."""
import json
import urllib.request
import uuid
from pathlib import Path

origin = 'http://127.0.0.1:3198'

def request(path, data=None):
    body = None if data is None else json.dumps(data).encode()
    headers = {} if body is None else {'Origin': origin, 'Content-Type': 'application/json'}
    req = urllib.request.Request(origin + '/words' + path, data=body, headers=headers)
    with urllib.request.urlopen(req, timeout=10) as response:
        return json.load(response)

def action(state, **fields):
    return {'id': str(uuid.uuid4()), 'revision': state['revision'],
            'epoch': state['state']['epoch'], **fields}

catalog = request('/api/cet/catalog')
words = {word['term']: word for word in catalog['words']}
assert len(words) == 7870
with open(Path(__file__).resolve().parent.parent / 'sources/cet/exam2-words-20261208.json', encoding='utf-8') as f:
    selected = json.load(f)['entries']
assert len(selected) == 24 and {item['term'] for item in selected} <= set(words)
assert {x['term'] for x in selected if x['supplemental']} == {'validation','harshly','self-regulate','undisguised'}
assert all(words[item['term']]['definitionStatus'] == 'supplemental' for item in selected if item['supplemental'])
expected = {words[item['term']]['id'] for item in selected}

state = request('/api/cet')
state = request('/api/cet', action(state, type='start', kind='exam'))
old = state['state']['sessions'][-1]
state = request('/api/cet', action(state, type='start', kind='paper2'))
session = state['state']['sessions'][-1]
assert session['scope'] == 'exam2-words-20261208'
assert len(session['tasks']) == 10
assert len({task['wordId'] for task in session['tasks']}) == 10
assert all(task['wordId'] in expected and task['skill'] == 'reading' for task in session['tasks'])
assert next(x for x in state['state']['sessions'] if x['id'] == old['id']) == old
answer = action(state, type='review', sessionId=session['id'], taskId=session['tasks'][0]['id'],
                grade=1, hintLevel=0, answer='', seconds=10)
state = request('/api/cet', answer)
assert state['state']['events'][-1]['scope'] == 'exam2-words-20261208'
assert len(request('/api/cet', answer)['state']['events']) == 1
assert request('/api/cet')['state']['sessions'][-1]['lessonEventId'] == answer['id']
state = request('/api/cet', action(state, type='lesson', sessionId=session['id'], eventId=answer['id']))
for task in session['tasks'][1:6]:
    state = request('/api/cet', action(state, type='review', sessionId=session['id'],
        taskId=task['id'], grade=3, hintLevel=0, answer='', seconds=10))
state = request('/api/cet', action(state, type='start', kind='paper2-review'))
review = state['state']['sessions'][-1]
assert review['scope'] == 'exam2-review-20261208'
assert any(task['wordId'] == session['tasks'][0]['wordId'] for task in review['tasks'])
assert next(x for x in state['state']['sessions'] if x['id'] == old['id']) == old
print('Isolated check passed: 24 terms, old queue, independent grading, retry and delayed review.')
