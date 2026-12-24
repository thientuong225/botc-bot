/**
 * healthServer.js
 * ---------------------------------------------
 * HTTP server nhỏ để nền tảng hosting (ví dụ Render) kiểm tra bot còn chạy.
 */

const http = require('node:http');

const DEFAULT_PORT = 10000;

function startHealthServer(port = process.env.PORT || DEFAULT_PORT) {
    const server = http.createServer((req, res) => {
        res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end(req.url === '/health' ? 'BOTC Bot is online!' : 'BOTC Discord Bot is running!');
    });

    server.listen(port, '0.0.0.0', () => {
        console.log(`🌐 HTTP server đang chạy tại port ${port}`);
    });

    return server;
}

module.exports = { startHealthServer };
