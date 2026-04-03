import http from 'http';

(async () => {
  try {
    const res = await fetch('http://127.0.0.1:3001/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: `test${Date.now()}@test.com`, name: 'Test', password: 'Password123' })
    });
    
    const cookie = res.headers.get('set-cookie');
    const authHeaderRaw = cookie ? cookie.split(';')[0] : null;

    console.log("Register Res:", await res.json(), authHeaderRaw);

    if(!authHeaderRaw) return console.error("No cookie");

    const recordsRes = await fetch('http://127.0.0.1:3001/api/records', {
        method: 'GET',
        headers: { 'Cookie': authHeaderRaw }
    });

    console.log("Records Status:", recordsRes.status);
    console.log("Records Res:", await recordsRes.text());

  } catch (err) {
    console.error("Fetch ERR", err);
  }
})();
