import { createServer } from 'node:http';

const server = createServer((request, response) => {
  const path = request.url.split('?')[0];
  const routes = {
    '/': { message: 'DevOps demo is running' },
    '/health': { status: 'ok' },
  };
  const knownRoute = Object.hasOwn(routes, path);
  const status = !knownRoute ? 404 : request.method !== 'GET' ? 405 : 200;
  const body = status === 200 ? routes[path] : { error: status === 404 ? 'Not found' : 'Method not allowed' };

  response.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    ...(status === 405 ? { allow: 'GET' } : {}),
  });
  response.end(JSON.stringify(body));
  console.log(JSON.stringify({ method: request.method, path, status }));
});

server.listen(Number(process.env.PORT ?? 8000), process.env.HOST ?? '127.0.0.1', () => {
  console.log(JSON.stringify({ event: 'listening', port: server.address().port }));
});

process.once('SIGTERM', () => server.close());
