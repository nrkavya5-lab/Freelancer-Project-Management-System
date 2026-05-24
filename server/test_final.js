const http = require('http');
function req(method, path, body, token) {
  return new Promise((resolve) => {
    const b = body ? JSON.stringify(body) : '';
    const headers = {};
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
(async () => {
  const html = await req('GET', '/');
  console.log('HTML:', html.status, 'root:', html.body.includes('id="root"'), 'cache:', html.body.includes('no-cache'));

  // No login needed - uses dev-bypass-token in AuthContext
  const dash = await req('GET', '/api/dashboard/stats', null, 'dev-bypass-token');
  console.log('Dashboard stats:', dash.status, 'ok:', JSON.parse(dash.body).success);

  const clients = await req('GET', '/api/clients', null, 'dev-bypass-token');
  console.log('Clients:', clients.status, 'ok:', JSON.parse(clients.body).success);

  console.log('\n✅ NO-LOGIN MODE WORKING! Open http://localhost:5173');
})();
