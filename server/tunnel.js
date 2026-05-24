const localtunnel = require('localtunnel');

(async () => {
  const tunnel = await localtunnel({ port: 5173, subdomain: 'myfreelancerapp' });
  console.log('Tunnel URL:', tunnel.url);
  tunnel.on('close', () => console.log('Tunnel closed'));
})();
