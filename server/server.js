import http from 'http';
import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import app from './app.js';
import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import { setSocketIO } from './services/notificationService.js';
import { ensureDefaultBadges } from './services/gamificationService.js';

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: env.clientUrl,
    credentials: true,
  },
});

io.use((socket, next) => {
  const token = socket.handshake.auth?.token;
  if (!token) return next();
  try {
    const decoded = jwt.verify(token, env.jwtSecret);
    socket.userId = decoded.id;
  } catch {
    // Allow anonymous socket without joining private room
  }
  next();
});

io.on('connection', (socket) => {
  if (socket.userId) {
    socket.join(`user:${socket.userId}`);
  }
});

setSocketIO(io);

const start = async () => {
  const conn = await connectDB();
  if (conn) {
    await ensureDefaultBadges();
  }
  server.listen(env.port, () => {
    console.log(`Company Connection API running on http://localhost:${env.port} (${env.nodeEnv})`);
  });
};

start().catch((err) => {
  console.error('[Startup Error]', err.message);
  process.exit(1);
});
