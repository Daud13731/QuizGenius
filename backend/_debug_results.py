import httpx

BASE = 'http://127.0.0.1:8099'

# Login as student
resp = httpx.post(f'{BASE}/api/v1/auth/login', json={'email': 'student@quizgenius.com', 'password': 'student123'}, timeout=30)
st_token = resp.json()['access_token']
hs = {'Authorization': f'Bearer {st_token}'}

# Test GET /student/results
r = httpx.get(f'{BASE}/api/v1/student/results', headers=hs, timeout=30)
print('GET /student/results:')
print('Status:', r.status_code)
try:
    print('Response:', r.json())
except:
    print('Response body:', r.text)

# Also test with full URL as frontend would call it
# The frontend api.ts has baseURL = `${API_BASE}/api/v1`
# and calls api.get('/student/results') which resolves to `${API_BASE}/api/v1/student/results`
# Let's verify what VITE_API_URL is
