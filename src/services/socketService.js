import io from 'socket.io-client';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '@env';

class SocketService {
  constructor() {
    this.socket = null;
    this.isConnected = false;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.reconnectDelay = 1000;
    this.listeners = new Map();
  }

  // Kết nối socket
  async connect() {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        console.log('No token found, cannot connect to socket');
        return;
      }

      // Sử dụng API_BASE_URL thay vì localhost
      const socketUrl = API_BASE_URL ? API_BASE_URL.replace('/api', '') : 'http://localhost:5000';
      console.log('Connecting to socket at:', socketUrl);

      // Tạo socket connection
      this.socket = io(socketUrl, {
        auth: {
          token: token
        },
        transports: ['websocket', 'polling'],
        timeout: 20000,
        forceNew: true
      });

      // Socket event listeners
      this.socket.on('connect', () => {
        console.log('✅ Socket connected');
        this.isConnected = true;
        this.reconnectAttempts = 0;
      });

      this.socket.on('disconnect', (reason) => {
        console.log('❌ Socket disconnected:', reason);
        this.isConnected = false;
        
        if (reason === 'io server disconnect') {
          // Server disconnected, try to reconnect
          this.reconnect();
        }
      });

      this.socket.on('connect_error', (error) => {
        console.error('Socket connection error:', error);
        this.isConnected = false;
        this.reconnect();
      });

      this.socket.on('error', (error) => {
        console.error('Socket error:', error);
      });

      // Chat events
      this.socket.on('new_message', (data) => {
        console.log('📨 New message received:', data);
        this.emit('new_message', data);
      });

      this.socket.on('message-received', (data) => {
        console.log('📨 Message received:', data);
        this.emit('message-received', data);
      });

      this.socket.on('typing_start', (data) => {
        console.log('⌨️ Typing started:', data);
        this.emit('typing_start', data);
      });

      this.socket.on('typing_stop', (data) => {
        console.log('⌨️ Typing stopped:', data);
        this.emit('typing_stop', data);
      });

      this.socket.on('user-typing', (data) => {
        console.log('⌨️ User typing:', data);
        this.emit('user-typing', data);
      });

      this.socket.on('user_joined', (data) => {
        console.log('👤 User joined:', data);
        this.emit('user_joined', data);
      });

      this.socket.on('user_left', (data) => {
        console.log('👤 User left:', data);
        this.emit('user_left', data);
      });

    } catch (error) {
      console.error('Error connecting to socket:', error);
    }
  }

  // Reconnect logic
  reconnect() {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.log('Max reconnection attempts reached');
      return;
    }

    this.reconnectAttempts++;
    console.log(`🔄 Attempting to reconnect (${this.reconnectAttempts}/${this.maxReconnectAttempts})`);

    setTimeout(() => {
      this.connect();
    }, this.reconnectDelay * this.reconnectAttempts);
  }

  // Ngắt kết nối
  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
      console.log('🔌 Socket disconnected');
    }
  }

  // Join chat room
  joinRoom(roomId) {
    if (this.socket && this.isConnected) {
      this.socket.emit('join_room', { roomId });
      console.log(`🚪 Joined room: ${roomId}`);
    } else {
      console.log('Socket not connected, cannot join room');
    }
  }

  // Join chat room (alias)
  joinChatRoom(roomId) {
    this.joinRoom(roomId);
  }

  // Leave chat room
  leaveRoom(roomId) {
    if (this.socket && this.isConnected) {
      this.socket.emit('leave_room', { roomId });
      console.log(`🚪 Left room: ${roomId}`);
    }
  }

  // Leave chat room (alias)
  leaveChatRoom(roomId) {
    this.leaveRoom(roomId);
  }

  // Gửi tin nhắn qua socket
  sendMessage(roomId, message) {
    if (this.socket && this.isConnected) {
      this.socket.emit('send_message', {
        roomId,
        content: message,
        type: 'text',
        timestamp: new Date().toISOString()
      });
      console.log(`📤 Message sent to room ${roomId}:`, message);
    } else {
      console.log('Socket not connected, cannot send message');
    }
  }

  // Gửi typing indicator
  sendTypingIndicator(roomId, isTyping) {
    if (this.socket && this.isConnected) {
      this.socket.emit('typing', {
        roomId,
        isTyping
      });
      console.log(`⌨️ Typing indicator sent to room ${roomId}:`, isTyping);
    }
  }

  // Gửi typing (alias)
  sendTyping(roomId, userType, isTyping) {
    this.sendTypingIndicator(roomId, isTyping);
  }

  // Subscribe to events
  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event).push(callback);
  }

  // Subscribe to message received (alias)
  onMessageReceived(callback) {
    this.on('message-received', callback);
  }

  // Subscribe to user typing (alias)
  onUserTyping(callback) {
    this.on('user-typing', callback);
  }

  // Unsubscribe from events
  off(event, callback) {
    if (this.listeners.has(event)) {
      const callbacks = this.listeners.get(event);
      const index = callbacks.indexOf(callback);
      if (index > -1) {
        callbacks.splice(index, 1);
      }
    }
  }

  // Emit events to listeners
  emit(event, data) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error(`Error in ${event} callback:`, error);
        }
      });
    }
  }

  // Check connection status
  isSocketConnected() {
    return this.isConnected && this.socket?.connected;
  }

  // Get socket instance
  getSocket() {
    return this.socket;
  }
}

export default new SocketService(); 