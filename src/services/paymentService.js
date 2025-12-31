import axiosInstance from '../utils/axiosInstance';

const paymentService = {
  // Lấy lịch sử thanh toán
  getPaymentHistory: async (params = {}) => {
    try {
      const queryString = new URLSearchParams(params).toString();
      const response = await axiosInstance.get(
        `/payment/history?${queryString}`
      );
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Lỗi khi lấy lịch sử thanh toán' };
    }
  },

  // Lấy chi tiết payment
  getPaymentDetail: async (paymentId) => {
    try {
      const response = await axiosInstance.get(`/payment/${paymentId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Lỗi khi lấy thông tin thanh toán' };
    }
  },

  // Hủy thanh toán đơn giản (chỉ cần paymentId)
  cancelPaymentSimple: async (paymentId) => {
    try {
      const response = await axiosInstance.post('/payment/cancel', {
        paymentId,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Lỗi khi hủy thanh toán' };
    }
  },

  // Tạo thanh toán cho appointment
  createAppointmentPayment: async (appointmentId, totalAmount = null, appointmentIds = null) => {
    try {
      const requestData = {
        appointmentId,
      };

      if (totalAmount) requestData.totalAmount = totalAmount;
      if (appointmentIds && appointmentIds.length > 0) requestData.appointmentIds = appointmentIds;

      const response = await axiosInstance.post('/payment/appointment', requestData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Lỗi khi tạo thanh toán' };
    }
  },

  // Tạo thanh toán cho course
  createCoursePayment: async (courseId) => {
    try {
      const response = await axiosInstance.post('/payment/course', {
        courseId,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Lỗi khi tạo thanh toán' };
    }
  },

  // Xác nhận thanh toán sau khi PayPal approve
  capturePayment: async (orderId, paymentId) => {
    try {
      const response = await axiosInstance.post('/payment/capture', {
        orderId,
        paymentId,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Lỗi khi xác nhận thanh toán' };
    }
  },

  // Hủy thanh toán khi user cancel từ PayPal
  cancelPayment: async (orderId, paymentId) => {
    try {
      const response = await axiosInstance.post('/payment/cancel', {
        orderId,
        paymentId,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Lỗi khi hủy thanh toán' };
    }
  },

  // Hoàn tiền
  refundPayment: async (paymentId, amount = null, reason = '') => {
    try {
      const response = await axiosInstance.post('/payment/refund', {
        paymentId,
        amount,
        reason,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Lỗi khi hoàn tiền' };
    }
  },
};

export default paymentService; 