import axiosInstance from '../utils/axiosInstance';

// Lấy lịch sử hoạt động của user (bao gồm courseHistory, stats,...)
const userService = {
  getActivityHistory: async () => {
    try {
      const res = await axiosInstance.get('/user/activity-history');
      return res.data;
    } catch (error) {
      // Xử lý lỗi tại đây (nếu cần)
      throw error;
    }
  }
};

export default userService;
