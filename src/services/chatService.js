import axiosInstance from '../utils/axiosInstance';

class ChatService {
  // Tạo hoặc lấy chat room
  async createOrGetChatRoom(courseId, courseTitle) {
    try {
      const response = await axiosInstance.post('/chat/create', {
        courseId
      });
      return response.data;
    } catch (error) {
      console.error('Error creating/getting chat room:', error);
      throw error;
    }
  }

  // Lấy tin nhắn của chat room
  async getMessages(roomId) {
    try {
      // Web không có endpoint riêng để lấy messages, 
      // messages được trả về cùng với chat room
      const response = await axiosInstance.get(`/chat/${roomId}`);
      return response.data?.messages || [];
    } catch (error) {
      console.error('Error getting messages:', error);
      throw error;
    }
  }

  // Gửi tin nhắn
  async sendMessage(roomId, message) {
    try {
      const response = await axiosInstance.post(`/chat/${roomId}/message`, {
        content: message
      });
      return response.data;
    } catch (error) {
      console.error('Error sending message:', error);
      throw error;
    }
  }

  // Gửi typing indicator (web không có endpoint này, bỏ qua)
  async sendTypingIndicator(roomId, isTyping) {
    try {
      // Web không có endpoint typing indicator
      console.log('Typing indicator:', isTyping);
    } catch (error) {
      console.error('Error sending typing indicator:', error);
      // Không throw error vì typing indicator không quan trọng
    }
  }

  // Đánh dấu tin nhắn đã đọc (web không có endpoint này, bỏ qua)
  async markAsRead(roomId, messageId) {
    try {
      // Web không có endpoint mark as read
      console.log('Mark as read:', messageId);
    } catch (error) {
      console.error('Error marking message as read:', error);
    }
  }

  // Lấy danh sách chat rooms của user (web không có endpoint này, bỏ qua)
  async getUserChatRooms() {
    try {
      // Web không có endpoint này cho user
      return [];
    } catch (error) {
      console.error('Error getting user chat rooms:', error);
      throw error;
    }
  }

  // Xóa chat room (web không có endpoint này, bỏ qua)
  async deleteChatRoom(roomId) {
    try {
      // Web không có endpoint delete chat room
      console.log('Delete chat room:', roomId);
    } catch (error) {
      console.error('Error deleting chat room:', error);
      throw error;
    }
  }
}

export default new ChatService(); 