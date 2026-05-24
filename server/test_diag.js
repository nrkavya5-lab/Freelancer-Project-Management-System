const http = require('http');
function get(path) {
  return new Promise((resolve, reject) => {
    http.get('http://localhost:5173' + path, (res) => {
      let d = '';
      res.on('data', c => d += c);
      res.on('end', () => resolve({ status: res.statusCode, body: d }));
    }).on('error', reject);
  });
}
function post(path, body, token) {
  return new Promise((resolve, reject) => {
    const b = JSON.stringify(body);
    const r = http.request({
      hostname: 'localhost', port: 5173, path, method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': token ? 'Bearer ' + token : undefined }
    }, (res) => {
      let d = '';
      res.on('data', c => d += c);
      res.on('end', () => resolve({ status: res.statusCode, body: d }));
    });
    r.on('error', reject);
    r.write(b);
    r.end();
  });
}
(async () => {
  console.log('=== PRODUCTION DIAGNOSTIC ===');
  const html = await get('/');
  console.log('HTML:', html.status, 'hasRoot=' + html.body.includes('id="root"'));
  const cssMatch = html.body.match(/href="(\/assets\/[^"]+\.css)"/);
  if (cssMatch) {
    const css = await get(cssMatch[1]);
    console.log('CSS:', css.status, css.body.length + 'B', 'hasPrimary=' + css.body.includes('--primary'));
  }
  const login = await post('/api/auth/login', { email: 'alex@example.com', password: 'password123' });
  const ld = JSON.parse(login.body);
  console.log('Login:', login.status, 'ok=' + ld.success, 'hasToken=' + !!ld.token);
  if (ld.token) {
    const dash = await post('/api/auth/me', {}, ld.token);
    console.log('Auth/me:', dash.status, 'ok=' + JSON.parse(dash.body).success);
  }
  console.log('=== APP SHOULD RENDER ===');
})();
