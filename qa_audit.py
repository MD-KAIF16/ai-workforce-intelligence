import requests
import json
import sqlite3
import time

BASE_URL = 'http://127.0.0.1:8000/api'
FRONTEND_URL = 'http://127.0.0.1:3000'

print('=== API SECURITY & INTEGRITY AUDIT ===')

# 1. JWT Generation and Retrieval
login_data = {'email': 'admin@aiworkforce.io', 'password': 'admin123'}
res_login = requests.post(f'{BASE_URL}/auth/login', json=login_data)
if res_login.status_code == 200:
    print('✅ [PASS] Authentication endpoint (POST /auth/login)')
    token = res_login.json().get('access_token')
else:
    print('❌ [FAIL] Authentication endpoint')
    token = ''

headers = {'Authorization': f'Bearer {token}'}

# 2. Authorization / Protected Routes
res_dash = requests.get(f'{BASE_URL}/dashboard', headers=headers)
if res_dash.status_code == 200:
    print('✅ [PASS] Authorization (GET /dashboard with JWT)')
else:
    print('❌ [FAIL] Authorization')

# 3. Unauthorized Test
res_unauth = requests.get(f'{BASE_URL}/dashboard')
if res_unauth.status_code == 401:
    print('✅ [PASS] Guarded route rejects unauthenticated access (401)')
else:
    print(f'❌ [FAIL] Guarded route did not reject: {res_unauth.status_code}')

# 4. Database Integrity (Relationships)
print('\n=== DATABASE RELATIONSHIP AUDIT ===')
try:
    conn = sqlite3.connect('backend/ai_workforce.db')
    cursor = conn.cursor()
    # Check foreign keys
    cursor.execute('PRAGMA foreign_key_check;')
    fk_errors = cursor.fetchall()
    if not fk_errors:
        print('✅ [PASS] Foreign Key relationships intact (0 violations)')
    else:
        print(f'❌ [FAIL] Foreign Key violations found: {fk_errors}')
        
    cursor.execute('SELECT COUNT(*) FROM employees WHERE department_id NOT IN (SELECT id FROM departments)')
    orphan_emps = cursor.fetchone()[0]
    if orphan_emps == 0:
        print('✅ [PASS] Referential Integrity: 0 Orphaned Employees')
    else:
        print(f'❌ [FAIL] Referential Integrity: {orphan_emps} Orphaned Employees')
except Exception as e:
    print('❌ [FAIL] Database Audit:', e)

# 5. Frontend SEO and DOM Analysis
print('\n=== FRONTEND SEO & ACCESSIBILITY AUDIT ===')
try:
    res_front = requests.get(FRONTEND_URL)
    html = res_front.text
    
    if '<title>' in html:
        title = html.split('<title>')[1].split('</title>')[0]
        print(f'✅ [PASS] Title tag present: {title}')
    else:
        print('❌ [FAIL] Missing <title> tag')
        
    if 'name="description"' in html:
        print('✅ [PASS] Meta description present')
    else:
        print('❌ [FAIL] Missing meta description')
        
    if '<html lang="en">' in html or 'lang="en"' in html:
        print('✅ [PASS] HTML lang attribute present')
    else:
        print('❌ [FAIL] Missing HTML lang attribute')
        
except Exception as e:
    print('❌ [FAIL] Frontend Audit:', e)

print('\n=== AUDIT COMPLETE ===')
