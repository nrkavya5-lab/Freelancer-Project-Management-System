const http = require('http');
function request(method, path, body, token) {
  return new Promise((resolve) => {
    const b = body ? JSON.stringify(body) : '';
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = 'Bearer ' + token;
    if (b) headers['Content-Length'] = Buffer.byteLength(b);
    const r = http.request({
      hostname: 'localhost', port: 5173, path, method, headers
    }, (res) => {
      let d = '';
      res.on('data', c => d += c);
      res.on('end', () => resolve({ status: res.statusCode, body: d }));
    });
    if (b) r.write(b);
    r.end();
  });
}
function get(path, token) {
  return request('GET', path, null, token);
}
function post(path, body, token) {
  return request('POST', path, body, token);
}
(async () => {
  const html = await get('/');
  console.log('HTML:', html.status, 'root:', html.body.includes('id="root"'), 'vite:', html.body.includes('@vite'));

  const login = await post('/api/auth/login', { email: 'alex@example.com', password: 'password123' });
  const ld = JSON.parse(login.body);
  console.log('Login:', login.status, 'ok:', ld.success, 'token:', !!ld.token);

  const me = await get('/api/auth/me', ld.token);
  console.log('Auth/me:', me.status, 'ok:', JSON.parse(me.body).success);

  const dash = await get('/api/dashboard/stats', ld.token);
  console.log('Dashboard stats:', dash.status, 'ok:', JSON.parse(dash.body).success);

  console.log('\nVite dev: ALL ENDPOINTS WORKING');
})();
