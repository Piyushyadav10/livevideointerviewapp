import { create } from 'zustand';
import { io } from 'socket.io-client';

const useRoomStore = create((set, get) => ({
  socket: null,
  code: '// Start coding here...\n',
  language: 'javascript',
  messages: [],
  roomUsers: [],
  connected: false,

  connect: () => {
    if (get().socket) return;
    const socket = io('/', { transports: ['websocket', 'polling'] });
    socket.on('connect', () => set({ connected: true }));
    socket.on('disconnect', () => set({ connected: false }));

    socket.on('room-state', ({ code, language, chat }) => {
      set({ code: code || '// Start coding here...\n', language: language || 'javascript', messages: chat || [] });
    });
    socket.on('code-update', (code) => set({ code }));
    socket.on('language-update', (language) => set({ language }));
    socket.on('new-message', (msg) => set((s) => ({ messages: [...s.messages, msg] })));
    socket.on('room-users', (users) => set({ roomUsers: users }));
    socket.on('user-joined', ({ userName }) => {
      set((s) => ({ messages: [...s.messages, { sender: 'system', senderName: 'System', text: `${userName} joined the room`, timestamp: new Date() }] }));
    });
    socket.on('user-left', ({ userName }) => {
      set((s) => ({ messages: [...s.messages, { sender: 'system', senderName: 'System', text: `${userName} left the room`, timestamp: new Date() }] }));
    });
    socket.on('session-ended', () => {
      set((s) => ({ messages: [...s.messages, { sender: 'system', senderName: 'System', text: 'Interview session has ended.', timestamp: new Date() }] }));
    });

    set({ socket });
  },

  joinRoom: (roomId, userId, userName) => {
    const { socket } = get();
    if (socket) socket.emit('join-room', { roomId, userId, userName });
  },

  sendCode: (roomId, code) => {
    set({ code });
    const { socket } = get();
    if (socket) socket.emit('code-change', { roomId, code });
  },

  sendLanguage: (roomId, language) => {
    set({ language });
    const { socket } = get();
    if (socket) socket.emit('language-change', { roomId, language });
  },

  sendMessage: (roomId, sender, senderName, text) => {
    const { socket } = get();
    if (socket) socket.emit('chat-message', { roomId, sender, senderName, text });
  },

  endSession: (roomId) => {
    const { socket } = get();
    if (socket) socket.emit('end-session', { roomId });
  },

  disconnect: () => {
    const { socket } = get();
    if (socket) {
      socket.disconnect();
      set({ socket: null, connected: false, code: '', messages: [], roomUsers: [] });
    }
  },
}));

export default useRoomStore;
