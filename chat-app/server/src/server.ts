import http from 'http';
import { Server } from 'socket.io';
import { Message, User } from './types.js';

const server = http.createServer();
const io = new Server(server, {
  cors: {
    origin: process.env.CORS_ORIGIN || '*',
    methods: ['GET', 'POST'],
  },
  pingTimeout: 60000,
  pingInterval: 25000,
});

const users = new Map<string, User>();

const avatarColors: string[] = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4',
  '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F',
  '#BB8FCE', '#85C1E9', '#F8C471', '#82E0AA',
];

let messageHistory: Message[] = [];
const MAX_HISTORY = 100;

function createColor(): string {
  return avatarColors[Math.floor(Math.random() * avatarColors.length)];
}

function createId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function addMessage(msg: Message) {
  messageHistory.push(msg);
  if (messageHistory.length > MAX_HISTORY) {
    messageHistory = messageHistory.slice(-MAX_HISTORY);
  }
}

io.on('connection', (socket) => {
  socket.on('join_chat', (username: string) => {
    if (!username.trim()) return;

    const existing = Array.from(users.values()).find(
      (u) => u.username.toLowerCase() === username.trim().toLowerCase()
    );
    if (existing) {
      socket.emit('error', 'Username already taken');
      return;
    }

    const user: User = {
      id: socket.id,
      username: username.trim(),
      avatar: '',
      color: createColor(),
      joinedAt: Date.now(),
    };
    users.set(socket.id, user);

    io.emit('user_joined', { user, users: Array.from(users.values()) });

    const joinMsg: Message = {
      id: createId(),
      senderId: 'system',
      senderName: 'System',
      text: `${user.username} joined the chat`,
      timestamp: new Date().toISOString(),
      avatar: '',
    };
    addMessage(joinMsg);
    io.emit('receive_message', joinMsg);
  });

  socket.on('send_message', (data: { text: string }) => {
    const user = users.get(socket.id);
    if (!user || !data.text.trim()) return;

    const message: Message = {
      id: createId(),
      senderId: user.id,
      senderName: user.username,
      text: data.text.trim(),
      timestamp: new Date().toISOString(),
      avatar: '',
    };
    addMessage(message);
    io.emit('receive_message', message);
  });

  socket.on('typing', (data: { typing: boolean }) => {
    const user = users.get(socket.id);
    if (!user) return;
    io.emit('receive_typing', {
      userId: user.id,
      username: user.username,
      typing: data.typing,
    });
  });

  socket.on('disconnect', () => {
    const user = users.get(socket.id);
    if (user) {
      users.delete(socket.id);
      io.emit('user_left', { userId: socket.id, users: Array.from(users.values()) });

      const leaveMsg: Message = {
        id: createId(),
        senderId: 'system',
        senderName: 'System',
        text: `${user.username} left the chat`,
        timestamp: new Date().toISOString(),
        avatar: '',
      };
      addMessage(leaveMsg);
      io.emit('receive_message', leaveMsg);
    }
  });
});

const PORT = Number(process.env.PORT || 3001);
server.listen(PORT, () => {
  console.log(`Chat server running on port ${PORT}`);
});

export { io };
