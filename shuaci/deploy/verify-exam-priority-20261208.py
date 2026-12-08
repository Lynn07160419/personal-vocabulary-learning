"""Verify the deployed release against its disposable isolated database."""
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

def action(snapshot, **fields):
    return {'id': str(uuid.uuid4()), 'revision': snapshot['revision'],
            'epoch': snapshot['state']['epoch'], **fields}

catalog = request('/api/cet/catalog')
words = {word['term']: word for word in catalog['words']}
assert len(words) == 7866
assert words['look away from']['meaning'] == '把视线从……移开；回避、无视（问题）'
assert 'polarisation' in words['polarization']['variants']
with open(Path(__file__).resolve().parent.parent / 'sources/cet/exam-words-20261208.json', encoding='utf-8') as f:
    selected = json.load(f)['entries']
assert len(selected) == 10 and {item['term'] for item in selected} <= set(words)
expected = {words[item['term']]['id'] for item in selected}

state = request('/api/cet')
state = request('/api/cet', action(state, type='start', kind='diagnostic'))
old = state['state']['sessions'][-1]
state = request('/api/cet', action(state, type='start', kind='exam'))
session = state['state']['sessions'][-1]
assert session['scope'] == 'exam-words-20261208'
assert {task['wordId'] for task in session['tasks']} == expected
assert all(task['skill'] == 'reading' for task in session['tasks'])
assert next(x for x in state['state']['sessions'] if x['id'] == old['id']) == old
answer = action(state, type='review', sessionId=session['id'], taskId=session['tasks'][0]['id'],
                grade=1, hintLevel=0, answer='', seconds=10)
state = request('/api/cet', answer)
assert state['state']['events'][-1]['scope'] == 'exam-words-20261208'
assert len(request('/api/cet', answer)['state']['events']) == 1
assert request('/api/cet')['state']['sessions'][-1]['lessonEventId'] == answer['id']
state = request('/api/cet', action(state, type='lesson', sessionId=session['id'], eventId=answer['id']))
for task in session['tasks'][1:6]:
    state = request('/api/cet', action(state, type='review', sessionId=session['id'],
        taskId=task['id'], grade=3, hintLevel=0, answer='', seconds=10))
state = request('/api/cet', action(state, type='start', kind='exam-review'))
review = state['state']['sessions'][-1]
assert review['scope'] == 'exam-review-20261208'
assert any(task['wordId'] == session['tasks'][0]['wordId'] for task in review['tasks'])
assert next(x for x in state['state']['sessions'] if x['id'] == old['id']) == old
print('Isolated check passed: 10 requested terms, old queue, independent grading, retry and delayed review.')
