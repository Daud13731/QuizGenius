import httpx

BASE = 'http://127.0.0.1:8099'


def register(name, email, role):
    r = httpx.post(f'{BASE}/api/v1/auth/register', json={
        'full_name': name, 'email': email, 'password': 'pw123456', 'role': role
    }, timeout=30)
    return r


def login(email):
    r = httpx.post(f'{BASE}/api/v1/auth/login', json={'email': email, 'password': 'pw123456'}, timeout=30)
    return {'Authorization': f"Bearer {r.json()['access_token']}"}


print('register A:', register('Teacher A', 'ta@example.com', 'teacher').status_code)
print('register B:', register('Teacher B', 'tb@example.com', 'teacher').status_code)
print('register S:', register('Stud One', 'st@example.com', 'student').status_code)

ha = login('ta@example.com')
hb = login('tb@example.com')
hs = login('st@example.com')

m = httpx.get(f'{BASE}/api/v1/teacher/dashboard/metrics', headers=ha, timeout=30)
print('metrics before:', m.status_code, m.json())

c1 = httpx.post(f'{BASE}/api/v1/teacher/courses', headers=ha, json={
    'name': 'Machine Learning', 'description': 'Intro to ML concepts.', 'short_name': 'ML'
}, timeout=30)
print('create:', c1.status_code, c1.json())

bad = httpx.post(f'{BASE}/api/v1/teacher/courses', headers=ha, json={'name': '   '}, timeout=30)
print('create empty name:', bad.status_code, bad.json())

la = httpx.get(f'{BASE}/api/v1/teacher/courses', headers=ha, timeout=30).json()
lb = httpx.get(f'{BASE}/api/v1/teacher/courses', headers=hb, timeout=30).json()
print('A sees:', la['total'], [x['name'] for x in la['courses']])
print('B sees:', lb['total'], [x['name'] for x in lb['courses']])

print('student blocked:', httpx.get(f'{BASE}/api/v1/teacher/courses', headers=hs, timeout=30).status_code)
print('anonymous blocked:', httpx.get(f'{BASE}/api/v1/teacher/courses', timeout=30).status_code)

print('metrics after:', httpx.get(f'{BASE}/api/v1/teacher/dashboard/metrics', headers=ha, timeout=30).json())

codes = set()
for i in range(12):
    r = httpx.post(f'{BASE}/api/v1/teacher/courses', headers=ha, json={'name': f'Course {i}'}, timeout=30)
    codes.add(r.json()['course_code'])
print('unique codes:', len(codes) == 12)
print('format (QG-XXXXX):', all(len(x) == 8 and x.startswith('QG-') for x in codes))
print('sample:', sorted(codes)[:4])

print('student login still OK:', httpx.post(f'{BASE}/api/v1/auth/login', json={
    'email': 'st@example.com', 'password': 'pw123456'}, timeout=30).status_code)
print('teacher login still OK:', httpx.post(f'{BASE}/api/v1/auth/login', json={
    'email': 'ta@example.com', 'password': 'pw123456'}, timeout=30).status_code)
print('health:', httpx.get(f'{BASE}/health', timeout=30).json())