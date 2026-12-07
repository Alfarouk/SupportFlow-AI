const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');

const directory = path.resolve(__dirname, '../frontend');
const files = {'/':'index.html','/style.css':'style.css','/app.js':'app.js','/config.js':'config.js'};
const types = {'.html':'text/html','.css':'text/css','.js':'text/javascript'};

http.createServer(async (request, response) => {
  const file = files[new URL(request.url, 'http://127.0.0.1').pathname];
  if (request.method !== 'GET' || !file) {
    response.writeHead(404).end();
    return;
  }
  try {
    const data = await fs.readFile(path.join(directory, file));
    response.writeHead(200, {'Content-Type': types[path.extname(file)] + '; charset=utf-8'});
    response.end(data);
  } catch {
    response.writeHead(500).end();
  }
}).listen(4173, '127.0.0.1', () => console.log('SupportFlow AI at http://127.0.0.1:4173'));
