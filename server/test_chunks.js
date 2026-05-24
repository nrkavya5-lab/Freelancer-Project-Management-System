const http = require('http');
const chunks = ['Dashboard-12Hnvg6L','Clients-B5RNlH_1','Projects-2qBNiBtX','Tasks-DqVmABtZ','Invoices-Bd6r4Ho_','Login-DhHx5yB5','ClientPortal-DN1hlfN7'];
let ok = 0;
let i = 0;
chunks.forEach((c, idx) => {
  http.get('http://localhost:5173/assets/' + c + '.js', (res) => {
    let d = '';
    res.on('data', x => d += x);
    res.on('end', () => {
      if (res.statusCode === 200) ok++;
      console.log(c + ': ' + res.statusCode + ' ' + (d.length/1024).toFixed(1) + 'KB');
      if (++i === chunks.length) console.log('\n' + ok + '/' + chunks.length + ' chunks OK');
    });
  }).on('error', e => { console.log(c + ': ERROR ' + e.message); if (++i === chunks.length) console.log(ok + '/' + chunks.length + ' chunks OK'); });
});
