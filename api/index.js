import app from '../server.js';

export default function handler(req, res) {
  const url = new URL(req.url || '/api', 'http://localhost');
  const routedPath = url.searchParams.get('__path');

if (routedPath) {
    url.searchParams.delete('__path');

const cleanPath = routedPath.replace(/^\/+|\/+$/g, '');
    const query = url.searchParams.toString();

req.url = `/api/${cleanPath}${query ? `?${query}` : ''}`;
  }

return app(req, res);
}
