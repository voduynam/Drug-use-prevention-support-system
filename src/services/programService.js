import axiosInstance from '../utils/axiosInstance';

const programService = {
  // ===================== API CHO ADMIN =====================

  // Lấy tất cả chương trình (Admin)
  async getAllPrograms(params = {}) {
    try {
      const response = await axiosInstance.get('/programs/admin', {
        params: {
          page: params.page || 1,
          limit: params.limit || 10,
          status: params.status,
          programType: params.programType,
          targetAudience: params.targetAudience,
          search: params.search,
        },
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Tạo chương trình mới (Admin)
  async createProgram(programData) {
    try {
      const formData = new FormData();

      // Thêm dữ liệu text
      Object.keys(programData).forEach(key => {
        if (key !== 'thumbnail' && programData[key] !== undefined) {
          if (key === 'targetAudience' && Array.isArray(programData[key])) {
            // Gửi array dưới dạng JSON string
            formData.append(key, JSON.stringify(programData[key]));
          } else if (
            key === 'programSurveys' &&
            Array.isArray(programData[key])
          ) {
            // Gửi programSurveys array dưới dạng JSON string
            formData.append(key, JSON.stringify(programData[key]));
          } else {
            formData.append(key, programData[key]);
          }
        }
      });

      // Thêm file thumbnail nếu có
      if (programData.thumbnail) {
        formData.append('thumbnail', programData.thumbnail);
      }

      const response = await axiosInstance.post('/programs/admin', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Lấy chi tiết chương trình (Admin)
  async getProgramById(id) {
    try {
      const response = await axiosInstance.get(`/programs/admin/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Cập nhật chương trình (Admin)
  async updateProgram(id, programData) {
    try {
      const formData = new FormData();

      // Thêm dữ liệu text
      Object.keys(programData).forEach(key => {
        if (key !== 'thumbnail' && programData[key] !== undefined) {
          if (key === 'targetAudience' && Array.isArray(programData[key])) {
            // Gửi array dưới dạng JSON string
            formData.append(key, JSON.stringify(programData[key]));
          } else if (
            key === 'programSurveys' &&
            Array.isArray(programData[key])
          ) {
            // Gửi programSurveys array dưới dạng JSON string
            formData.append(key, JSON.stringify(programData[key]));
          } else {
            formData.append(key, programData[key]);
          }
        }
      });

      // Thêm file thumbnail nếu có
      if (programData.thumbnail) {
        formData.append('thumbnail', programData.thumbnail);
      }

      const response = await axiosInstance.put(
        `/programs/admin/${id}`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Xóa chương trình (Admin)
  async deleteProgram(id) {
    try {
      const response = await axiosInstance.delete(`/programs/admin/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Lấy thống kê chương trình (Admin)
  async getProgramStats() {
    try {
      const response = await axiosInstance.get('/programs/admin/stats');
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Lấy thống kê khảo sát của chương trình (Admin)
  async getProgramSurveyStats(id) {
    try {
      const response = await axiosInstance.get(
        `/programs/admin/${id}/survey-stats`
      );
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Lấy chi tiết khảo sát của chương trình (Admin)
  async getProgramSurveyDetails(programId, surveyId) {
    try {
      const response = await axiosInstance.get(
        `/programs/admin/${programId}/surveys/${surveyId}/details`
      );
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Cập nhật survey cho chương trình (Admin)
  async updateProgramSurvey(programId, surveyData) {
    try {
      const response = await axiosInstance.put(
        `/programs/admin/${programId}/survey`,
        surveyData
      );
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // ===================== API CHO USER =====================

  // Lấy danh sách chương trình công khai
  async getPublicPrograms(params = {}) {
    try {
      const response = await axiosInstance.get('/programs/public', {
        params: {
          page: params.page || 1,
          limit: params.limit || 10,
          programType: params.programType,
          targetAudience: params.targetAudience,
          search: params.search,
        },
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Lấy chi tiết chương trình công khai
  async getPublicProgramById(id) {
    try {
      const response = await axiosInstance.get(`/programs/public/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Đăng ký tham gia chương trình
  async registerForProgram(id) {
    try {
      const response = await axiosInstance.post(`/programs/${id}/register`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Hủy đăng ký tham gia chương trình
  async unregisterFromProgram(id) {
    try {
      const response = await axiosInstance.delete(`/programs/${id}/register`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Admin hủy đăng ký cho user
  async adminUnregisterUser(programId, userId, reason = '') {
    try {
      const response = await axiosInstance.delete(
        `/programs/${programId}/admin/unregister/${userId}`,
        {
          data: { reason },
        }
      );
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Admin check-in cho user
  async adminCheckInUser(programId, userId) {
    try {
      const response = await axiosInstance.post(
        `/programs/${programId}/admin/checkin/${userId}`
      );
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Admin check-out cho user
  async adminCheckOutUser(programId, userId) {
    try {
      const response = await axiosInstance.post(
        `/programs/${programId}/admin/checkout/${userId}`
      );
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Lấy danh sách người tham gia chương trình (Admin)
  async getProgramParticipants(programId, filters = {}) {
    try {
      const params = new URLSearchParams();

      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          params.append(key, value);
        }
      });

      const queryString = params.toString();
      const url = `/programs/${programId}/participants${queryString ? `?${queryString}` : ''}`;

      const response = await axiosInstance.get(url);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Kiểm tra trạng thái đăng ký cho nhiều chương trình cùng lúc
  async checkMultipleRegistrationStatuses(programIds) {
    try {
      const response = await axiosInstance.post(
        '/programs/check-registration-statuses',
        {
          programIds,
        }
      );
      return response.data;
    } catch (error) {
      // Nếu API chưa có hoặc user chưa đăng nhập, trả về object với tất cả false
      const statusMap = {};
      programIds.forEach(id => {
        statusMap[id] = false;
      });
      return { success: true, data: statusMap };
    }
  },

  // Lấy danh sách chương trình đã đăng ký
  async getMyRegistrations(params = {}) {
    try {
      const response = await axiosInstance.get('/programs/my-registrations', {
        params: {
          page: params.page || 1,
          limit: params.limit || 10,
        },
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Lấy danh sách khảo sát có thể làm cho chương trình
  async getAvailableSurveys(programId) {
    try {
      const response = await axiosInstance.get(
        `/programs/${programId}/available-surveys`
      );
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Kiểm tra trạng thái hoàn thành khảo sát
  async getSurveyCompletion(programId) {
    try {
      const response = await axiosInstance.get(
        `/programs/${programId}/survey-completion`
      );
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Lấy kết quả program survey với đầy đủ câu hỏi và câu trả lời
  async getProgramSurveyResults(surveyId, submissionId) {
    try {
      const response = await axiosInstance.get(
        `/surveys/${surveyId}/program-results/${submissionId}`
      );
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Lấy survey data của user trong chương trình (Admin)
  async getUserProgramSurveys(programId, userId) {
    try {
      const response = await axiosInstance.get(
        `/programs/admin/${programId}/user-surveys/${userId}`
      );
      console.log(response.data);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Lấy danh sách submissions của program survey (Admin)
  async getProgramSurveySubmissions(programId, surveyId, filters = {}) {
    try {
      const params = new URLSearchParams();

      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          params.append(key, value);
        }
      });

      const queryString = params.toString();
      const url = `/programs/admin/${programId}/surveys/${surveyId}/submissions${queryString ? `?${queryString}` : ''}`;

      const response = await axiosInstance.get(url);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },
};

export default programService;
