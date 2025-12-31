import axiosInstance from '../utils/axiosInstance';

const refundRequestService = {
  // Tạo yêu cầu refund (User)
  createRefundRequest: async (paymentId, reason, appointmentId = null) => {
    try {
      const response = await axiosInstance.post('/refund-requests', {
        paymentId,
        reason,
        appointmentId
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Lỗi khi tạo yêu cầu hoàn tiền' };
    }
  },

  // Lấy danh sách refund requests của user
  getUserRefundRequests: async (params = {}) => {
    try {
      const queryString = new URLSearchParams(params).toString();
      const response = await axiosInstance.get(
        `/refund-requests/my-requests?${queryString}`
      );
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Lỗi khi lấy yêu cầu hoàn tiền' };
    }
  },

  // Lấy chi tiết refund request
  getRefundRequestDetail: async (requestId) => {
    try {
      const response = await axiosInstance.get(`/refund-requests/${requestId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Lỗi khi lấy chi tiết yêu cầu hoàn tiền' };
    }
  },

  // Hủy yêu cầu refund (User)
  cancelRefundRequest: async (requestId) => {
    try {
      const response = await axiosInstance.put(`/refund-requests/${requestId}/cancel`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Lỗi khi hủy yêu cầu hoàn tiền' };
    }
  },

  // Lấy refund requests liên quan đến consultant (chỉ xem)
  getConsultantRefundRequests: async (params = {}) => {
    try {
      const queryString = new URLSearchParams(params).toString();
      const response = await axiosInstance.get(
        `/refund-requests/consultant/requests?${queryString}`
      );
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Lỗi khi lấy yêu cầu hoàn tiền của consultant' };
    }
  },

  // Admin/Staff/Manager: Lấy danh sách tất cả refund requests
  getAdminRefundRequests: async (params = {}) => {
    try {
      const queryString = new URLSearchParams(params).toString();
      const response = await axiosInstance.get(
        `/refund-requests/admin/requests?${queryString}`
      );
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Lỗi khi lấy danh sách yêu cầu hoàn tiền' };
    }
  },

  // Admin/Staff/Manager: Duyệt yêu cầu refund
  approveRefundRequest: async (requestId, adminNotes = '') => {
    try {
      const response = await axiosInstance.put(`/refund-requests/admin/${requestId}/approve`, {
        adminNotes
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Lỗi khi duyệt yêu cầu hoàn tiền' };
    }
  },

  // Admin/Staff/Manager: Từ chối yêu cầu refund
  rejectRefundRequest: async (requestId, rejectionReason, adminNotes = '') => {
    try {
      const response = await axiosInstance.put(`/refund-requests/admin/${requestId}/reject`, {
        rejectionReason,
        adminNotes
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Lỗi khi từ chối yêu cầu hoàn tiền' };
    }
  },

  // Admin/Staff/Manager: Lấy thống kê refund requests
  getRefundRequestStats: async () => {
    try {
      const response = await axiosInstance.get('/refund-requests/admin/stats');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Lỗi khi lấy thống kê yêu cầu hoàn tiền' };
    }
  }
};

export default refundRequestService; 