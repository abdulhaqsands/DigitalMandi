import { Server as HttpServer } from 'http';
import { Server } from 'socket.io';
import { env } from '../config';

const origins = env.SOCKET_CORS_ORIGINS === '*' ? '*' : env.SOCKET_CORS_ORIGINS.split(',').map((o) => o.trim());

export function initSocket(httpServer: HttpServer): Server {
  const io = new Server(httpServer, {
    cors: { origin: origins, credentials: true },
    pingTimeout: 60000,
    pingInterval: 25000,
  });

  io.on('connection', (socket) => {
    socket.on('disconnect', () => {});
  });

  return io;
}
