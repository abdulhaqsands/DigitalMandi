import dotenv from 'dotenv';
dotenv.config();

import cluster from 'node:cluster';
import os from 'node:os';
import app from './app';
import { env } from './config';
import { initSocket } from './socket';

const PORT = env.PORT;
const useCluster = env.CLUSTER_ENABLED && env.NODE_ENV === 'production';
const numWorkers = env.CLUSTER_WORKERS ? parseInt(env.CLUSTER_WORKERS, 10) : os.cpus().length;

function startServer() {
  const tryListen = (port: number) => {
    const server = app.listen(port, () => {
      console.info(`[${process.pid}] Server listening on port ${port} (${env.NODE_ENV})`);
      if (env.SOCKET_ENABLED) initSocket(server);
    });
    server.on('error', (err: NodeJS.ErrnoException) => {
      if (err.code === 'EADDRINUSE') {
        console.warn(`Port ${port} in use, trying ${port + 1}...`);
        tryListen(port + 1);
      } else {
        throw err;
      }
    });
  };
  tryListen(PORT);
}

if (useCluster && cluster.isPrimary) {
  const workers = isNaN(numWorkers) || numWorkers < 1 ? os.cpus().length : Math.min(numWorkers, os.cpus().length);
  console.info(`Primary ${process.pid} starting ${workers} workers`);
  for (let i = 0; i < workers; i++) {
    cluster.fork();
  }
  cluster.on('exit', (worker, code) => {
    console.warn(`Worker ${worker.process.pid} exited (${code}). Spawning new worker.`);
    cluster.fork();
  });
} else {
  startServer();
}
