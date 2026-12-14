import { createServer } from 'node:http';

import { readFileSync } from 'node:fs';

const page = readFileSync(new URL('./index.html', import.meta.url));
const server = createServer((request, response) => {
  const path = request.url.split('?')[0];
  const routes = {
    '/': { message: 'Changed response for CI failure demo' },
    '/health': { status: 'ok' },
  };
  const knownRoute = Object.hasOwn(routes, path);
  const status = !knownRoute ? 404 : request.method !== 'GET' ? 405 : 200;
  const body = status === 200 ? routes[path] : { error: status === 404 ? 'Not found' : 'Method not allowed' };

  const showPage = path === '/' && status === 200 && request.headers.accept?.includes('text/html');
  response.writeHead(status, {
    'vary': 'Accept',
    'content-type': showPage ? 'text/html; charset=utf-8' : 'application/json; charset=utf-8',
    ...(status === 405 ? { allow: 'GET' } : {}),
  });
  response.end(showPage ? page : JSON.stringify(body));
  console.log(JSON.stringify({ method: request.method, path, status }));
});

server.listen(Number(process.env.PORT ?? 8000), process.env.HOST ?? '127.0.0.1', () => {
  console.log(JSON.stringify({ event: 'listening', port: server.address().port }));
});

process.once('SIGTERM', () => server.close());

