import axiosInstance from '../utils/axiosInstance';

// Lấy chi tiết khóa học
export const getCourseDetail = async (courseId) => {
  try {
    const response = await axiosInstance.get(`/course/${courseId}/detail`);
    // If successful, user is enrolled
    return { ...response.data, isEnrolled: true };
  } catch (error) {
    // If enrollment error, throw it to be handled by caller
    throw error.response?.data || error.message;
  }
};
export const getCourseDetailEnroll = async (courseId) => {
  try {
    const response = await axiosInstance.get(`/course/${courseId}/enroll`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Lấy tiến độ học của user
export const getCourseProgress = async (courseId) => {
  try {
    const response = await axiosInstance.get(`/course/${courseId}/progress`);
    
    // Handle 304 Not Modified response
    if (response.status === 304 || !response.data) {
      console.log('Course progress not modified, returning empty progress');
      return { data: {} };
    }
    
    return response.data;
  } catch (error) {
    console.error('Error fetching course progress:', error);
    throw error.response?.data || error.message;
  }
};

// Cập nhật tiến độ học
export const updateCourseProgress = async (courseId, videoId, progressData) => {
  try {
    // Map mobile format to backend format
    const backendData = {
      watched: progressData.completed || progressData.watched || false,
      quizPassed: progressData.quizPassed || false,
    };
    
    console.log(`📤 Updating progress: ${videoId} → watched: ${backendData.watched}, quizPassed: ${backendData.quizPassed}`);
    
    const response = await axiosInstance.post(`/course/${courseId}/progress/${videoId}`, backendData);
    return response.data;
  } catch (error) {
    console.error('Error updating course progress:', error);
    throw error.response?.data || error.message;
  }
};

// Đăng ký khóa học
export const enrollCourse = async (courseId) => {
  try {
    const response = await axiosInstance.post(`/course/${courseId}/enroll`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Đánh giá khóa học
export const rateCourse = async (courseId, rating, comment) => {
  try {
    const response = await axiosInstance.post(`/course/${courseId}/rate`, {
      rating,
      comment
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Lấy danh sách đánh giá
export const getCourseRatings = async (courseId) => {
  try {
    const response = await axiosInstance.get(`/course/${courseId}/ratings`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
}; 

export const createCoursePayment = async (courseId) => {
  try {
    const response = await axiosInstance.post('/payment/course', {
      courseId,
      platform: 'mobile'
    });
    // Đảm bảo trả về đúng object chứa approveUrl, orderId, paymentId
    return response.data.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
}; 

// Lấy thông tin khóa học (không cần đăng ký)
export const getCourseInfo = async (courseId) => {
  try {
    const response = await axiosInstance.get(`/course/${courseId}/info`);
    return response.data;
  } catch (error) {
    // Fallback to detail endpoint if info endpoint doesn't exist
    try {
      const response = await axiosInstance.get(`/course/${courseId}/detail`);
      return response.data;
    } catch (fallbackError) {
      throw fallbackError.response?.data || fallbackError.message;
    }
  }
};

// Lấy thông tin khóa học preview (không cần đăng ký)
export const getCoursePreview = async (courseId) => {
  try {
    // Try to get from course list first
    const listResponse = await axiosInstance.get('/course', {
      params: { limit: 100 }
    });
    
    const course = listResponse.data.data?.find(c => c._id === courseId);
    if (course) {
      // Return course without setting isEnrolled - let the caller determine
      return course;
    } else {
      throw new Error('Course not found');
    }
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Lấy thông tin khóa học từ danh sách (fallback)
export const getCourseFromList = async (courseId) => {
  try {
    const response = await axiosInstance.get('/course', {
      params: { limit: 100 }
    });
    
    const course = response.data.data?.find(c => c._id === courseId);
    if (course) {
      // Try to get videos from detail endpoint
      try {
        const detailResponse = await axiosInstance.get(`/course/${courseId}/detail`);
        return {
          ...course,
          ...detailResponse.data,
          isEnrolled: false
        };
      } catch (detailError) {
        // If detail fails due to enrollment, return course from list without videos
        if (detailError.error && detailError.error.includes("đăng ký")) {
          console.log('Detail endpoint requires enrollment, returning course from list without videos');
          return {
            ...course,
            isEnrolled: false
          };
        } else {
          // If other error, throw it
          throw detailError;
        }
      }
    } else {
      throw new Error('Course not found in list');
    }
  } catch (error) {
    throw error.response?.data || error.message;
  }
}; 