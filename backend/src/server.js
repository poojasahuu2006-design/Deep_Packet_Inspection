import http from 'node:http';
import { Server as SocketIOServer } from 'socket.io';
import { createApp } from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import { env } from './config/env.js';
import { ensureStorageDirs } from './middleware/upload.js';

async function startServer() {
  ensureStorageDirs();
  await connectDB(env.mongoUri);

  const app = createApp();
  const server = http.createServer(app);

  const io = new SocketIOServer(server, {
    cors: {
      origin: env.clientOrigins.includes('*') ? '*' : env.clientOrigins,
      credentials: true,
    },
  });

  io.on('connection', (socket) => {
    socket.on('scan:subscribe', (scanId) => {
      if (typeof scanId === 'string' && /^[a-f0-9]{24}$/i.test(scanId)) {
        socket.join(`scan:${scanId}`);
      }
    });

    socket.on('scan:unsubscribe', (scanId) => {
      if (typeof scanId === 'string') {
        socket.leave(`scan:${scanId}`);
      }
    });
  });

  app.set('io', io);

  server.listen(env.port, () => {
    console.log(`[Server] DPI backend listening on http://localhost:${env.port}`);
    console.log(`[Server] Allowed origins: ${env.clientOrigins.join(', ')}`);
  });

  const shutdown = async (signal) => {
    console.log(`[Server] Received ${signal}, shutting down gracefully...`);
    io.close();
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 5000).unref();
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

startServer().catch((err) => {
  console.error('[Server] Fatal startup error:', err.message);
  process.exit(1);
});
