import axiosInstance from '../utils/axiosInstance';

// Lấy danh sách chuyên gia tư vấn phòng ngừa ma túy
export const getConsultants = async (params = {}) => {
  try {
    const response = await axiosInstance.get('/consultants', { params });
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

// Lấy chi tiết chuyên gia tư vấn
export const getConsultantDetail = async (id) => {
  try {
    const response = await axiosInstance.get(`/consultants/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

// Lấy slot trống của chuyên gia theo ngày
export const getConsultantAvailability = async (id, date, type) => {
  try {
    const params = { date };
    if (type) {
      params.type = type;
    }
    const response = await axiosInstance.get(`/consultants/${id}/availability`, { params });
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

// Đặt lịch tư vấn
export const bookAppointment = async (appointmentData) => {
  try {
    const response = await axiosInstance.post('/consultants/appointments', appointmentData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

// Tạo thanh toán cho appointment
export const createAppointmentPayment = async (appointmentId, totalAmount = null, appointmentIds = null, paymentMethod = 'paypal') => {
  try {
    const requestData = { 
      appointmentId, 
      platform: 'mobile',
      paymentMethod 
    };
    if (totalAmount) requestData.totalAmount = totalAmount;
    if (appointmentIds && appointmentIds.length > 0) requestData.appointmentIds = appointmentIds;
    const response = await axiosInstance.post('/payment/appointment', requestData);
    // Trả về đúng cấu trúc như course để đảm bảo approveUrl, orderId, paymentId có sẵn
    return response.data.data || response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

// Xác nhận thanh toán (PayPal success)
export const capturePayment = async (orderId, paymentId) => {
  try {
    const response = await axiosInstance.post('/payment/capture', { orderId, paymentId });
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

// Hủy thanh toán (PayPal cancel)
export const cancelPayment = async (orderId, paymentId) => {
  try {
    const response = await axiosInstance.post('/payment/cancel', { orderId, paymentId });
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

// Lấy lịch sử cuộc hẹn của user
export const getUserAppointments = async (params = {}) => {
  try {
    const response = await axiosInstance.get('/consultants/my-appointments', { params });
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

// Đánh giá cuộc hẹn
export const rateAppointment = async (feedbackData) => {
  try {
    const response = await axiosInstance.post('/consultants/appointments/feedback', feedbackData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

// Hủy cuộc hẹn
export const cancelAppointment = async (appointmentId, reason = 'User cancelled during payment') => {
  try {
    const response = await axiosInstance.put(`/consultants/appointments/${appointmentId}/cancel`, {
      reason
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
}; 