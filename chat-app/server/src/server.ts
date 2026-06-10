import http from "http";
import { Server, type Socket } from "socket.io";
import type { Message, User } from "./types.js";

const server = http.createServer();
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
  pingTimeout: 60000,
  pingInterval: 25000,
});

const users = new Map<string, User>();

let messageHistory: Message[] = [];
const MAX_HISTORY = 100;

function createId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function addMessage(msg: Message) {
  messageHistory.push(msg);
  if (messageHistory.length > MAX_HISTORY) {
    messageHistory = messageHistory.slice(-MAX_HISTORY);
  }
}

io.on("connection", (socket: Socket) => {
  socket.on(
    "join",
    ({ username, userId }: { username: string; userId: string }) => {
      if (!username || !username.trim()) return;

      const trimmed = username.trim();

      // Check for duplicate username (case-insensitive)
      const existing = Array.from(users.values()).find(
        (u) => u.username.toLowerCase() === trimmed.toLowerCase(),
      );
      if (existing) {
        socket.emit("error", "Username already taken");
        return;
      }

      const user: User = {
        id: userId || socket.id,
        username: trimmed,
      };
      users.set(socket.id, user);

      // Notify all clients about new user
      io.emit("user_joined", {
        user: { ...user },
        users: Array.from(users.values()).map((u) => ({ ...u })),
      });

      // Send current user list to the joining user
      socket.emit(
        "user_list",
        Array.from(users.values()).map((u) => ({ ...u })),
      );

      // System join message
      const joinMsg: Message = {
        id: createId(),
        senderId: "system",
        senderName: "System",
        text: `${user.username} has joined the chat`,
        timestamp: new Date().toISOString(),
      };
      addMessage(joinMsg);
      io.emit("receive_message", joinMsg);
    },
  );

  socket.on(
    "send_message",
    (data: {
      id: string;
      senderId: string;
      senderName: string;
      text: string;
    }) => {
      const user = users.get(socket.id);
      if (!user || !data.text?.trim()) return;

      const message: Message = {
        id: data.id,
        senderId: data.senderId,
        senderName: data.senderName,
        text: data.text.trim(),
        timestamp: new Date().toISOString(),
      };
      addMessage(message);
      io.emit("receive_message", message);
    },
  );

  socket.on("typing", (data: { typing: boolean }) => {
    const user = users.get(socket.id);
    if (!user) return;
    // Broadcast to all OTHER clients (not the sender)
    socket.broadcast.emit("receive_typing", {
      userId: user.id,
      typing: data.typing,
    });
  });

  socket.on("leave_chat", () => {
    const user = users.get(socket.id);
    if (!user) return;
    users.delete(socket.id);
    io.emit("user_left", {
      leftUser: { ...user },
      users: Array.from(users.values()).map((u) => ({ ...u })),
    });

    const leaveMsg: Message = {
      id: createId(),
      senderId: "system",
      senderName: "System",
      text: `${user.username} has left the chat`,
      timestamp: new Date().toISOString(),
    };
    addMessage(leaveMsg);
    io.emit("receive_message", leaveMsg);
  });

  socket.on("disconnect", () => {
    const user = users.get(socket.id);
    if (user) {
      users.delete(socket.id);
      io.emit("user_left", {
        leftUser: { ...user },
        users: Array.from(users.values()).map((u) => ({ ...u })),
      });

      const leaveMsg: Message = {
        id: createId(),
        senderId: "system",
        senderName: "System",
        text: `${user.username} has left the chat`,
        timestamp: new Date().toISOString(),
      };
      addMessage(leaveMsg);
      io.emit("receive_message", leaveMsg);
    }
  });
});

const PORT = Number(process.env.PORT || 3001);
server.listen(PORT, () => {
  console.log(`Chat server running on port ${PORT}`);
});

export { io };
