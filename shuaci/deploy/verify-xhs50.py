"""Check the release against an isolated throwaway database, never the live DB."""
import json
import urllib.request
import uuid

origin = 'http://127.0.0.1:3198'

def request(path, data=None):
    body = None if data is None else json.dumps(data).encode()
    headers = {} if body is None else {'Origin': origin, 'Content-Type': 'application/json'}
    req = urllib.request.Request(origin + '/words' + path, data=body, headers=headers)
    with urllib.request.urlopen(req, timeout=10) as response:
        return json.load(response)

catalog = request('/api/cet/catalog')
assert len(catalog['words']) == 7864
words = {word['term']: word for word in catalog['words']}
assert words['telemedicine']['meaning'] == '远程医疗'
assert words['sustainable']['spotlightMeaning'] == '可持续的'
snapshot = request('/api/cet')
started = request('/api/cet', {'id': str(uuid.uuid4()), 'revision': snapshot['revision'],
    'epoch': snapshot['state']['epoch'], 'type': 'start', 'kind': 'spotlight'})
session = started['state']['sessions'][-1]
assert session['scope'] == 'xhs-day4-20261207'
assert len(session['tasks']) == 10
assert len({task['wordId'] for task in session['tasks']}) == 10
assert all(task['skill'] == 'reading' for task in session['tasks'])
action = {'id': str(uuid.uuid4()), 'revision': started['revision'], 'epoch': started['state']['epoch'],
    'type': 'review', 'sessionId': session['id'], 'taskId': session['tasks'][0]['id'],
    'grade': 1, 'hintLevel': 0, 'answer': '', 'seconds': 10}
scored = request('/api/cet', action)
assert scored['state']['events'][-1]['scope'] == session['scope']
resumed = request('/api/cet')
assert resumed['state']['events'] == scored['state']['events']
assert request('/api/cet', action)['state']['events'] == scored['state']['events']
snapshot = request('/api/cet', {'id': str(uuid.uuid4()), 'revision': resumed['revision'],
    'epoch': resumed['state']['epoch'], 'type': 'lesson', 'sessionId': session['id'], 'eventId': action['id']})
for task in session['tasks'][1:6]:
    snapshot = request('/api/cet', {'id': str(uuid.uuid4()), 'revision': snapshot['revision'],
        'epoch': snapshot['state']['epoch'], 'type': 'review', 'sessionId': session['id'],
        'taskId': task['id'], 'grade': 3, 'hintLevel': 0, 'answer': '', 'seconds': 10})
snapshot = request('/api/cet', {'id': str(uuid.uuid4()), 'revision': snapshot['revision'],
    'epoch': snapshot['state']['epoch'], 'type': 'start', 'kind': 'spotlight-review'})
review = snapshot['state']['sessions'][-1]
assert review['scope'] == 'xhs-day4-review-20261207'
assert any(task['wordId'] == session['tasks'][0]['wordId'] for task in review['tasks'])
print('Isolated release check passed: catalog, assessment, retry and focused weak-word review.')
