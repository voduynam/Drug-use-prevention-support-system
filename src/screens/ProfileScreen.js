import React, { useEffect, useContext, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Modal,
  Image,
  TextInput,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AuthContext } from "../contexts/AuthContext";
import { getUserAppointments, rateAppointment, cancelAppointment } from '../services/consultantService';
import LoadingScreen from '../components/LoadingScreen';
import { Ionicons } from '@expo/vector-icons';
import { Linking } from 'react-native';
import HeaderBack from '../components/HeaderBack';
import axiosInstance from '../utils/axiosInstance';

const statusLabels = {
  pending: 'Chờ thanh toán',
  confirmed: 'Đã thanh toán',
  completed: 'Đã hoàn thành',
  cancelled: 'Đã hủy',
  'no-show': 'Không đến',
  'in-progress': 'Đang diễn ra',
};
const statusColors = {
  pending: '#ffc107',
  confirmed: '#17a2b8',
  completed: '#28a745',
  cancelled: '#dc3545',
  'no-show': '#dc3545',
  'in-progress': '#6f42c1',
};



const ProfileScreen = ({ navigation }) => {
  const { user, logout } = useContext(AuthContext);

  // Appointment history state
  const [appointments, setAppointments] = useState([]);
  const [appointmentsLoading, setAppointmentsLoading] = useState(true);
  const [appointmentsError, setAppointmentsError] = useState('');
  const [appointmentsPagination, setAppointmentsPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0
  });
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [rating, setRating] = useState(5);
  const [comments, setComments] = useState('');
  const [submittingRating, setSubmittingRating] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [showAppointments, setShowAppointments] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  
  // Debug state
  console.log('[Modal Debug] showDetailModal:', showDetailModal, 'type:', typeof showDetailModal);
  const [detailAppointment, setDetailAppointment] = useState(null);

  // Profile editing states
  const [showEditProfileModal, setShowEditProfileModal] = useState(false);
  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);
  const [editingProfile, setEditingProfile] = useState({
    name: '',
    gender: '',
    dateOfBirth: '',
    ageGroup: ''
  });
  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [passwordLoading, setPasswordLoading] = useState(false);

  useEffect(() => {
    if (!user) {
      navigation.replace("Login");
    }
    fetchAppointments();
  }, [user, navigation]);

  const fetchAppointments = async (page = 1) => {
    setAppointmentsLoading(true);
    setAppointmentsError('');
    try {
      const params = {
        page: page,
        limit: appointmentsPagination.limit,
        status: undefined // Removed status filter
      };

      const result = await getUserAppointments(params);
      if (result.success !== false && result.data) {
        if (page === 1) {
          setAppointments(result.data || []);
        } else {
          // Ensure no duplicates when loading more
          const newAppointments = result.data || [];
          setAppointments(prev => {
            const existingIds = new Set(prev.map(app => app._id));
            const uniqueNew = newAppointments.filter(app => !existingIds.has(app._id));
            return [...prev, ...uniqueNew];
          });
        }

        // Cập nhật pagination info
        if (result.pagination) {
          setAppointmentsPagination(prev => ({
            ...prev,
            page: result.pagination.page,
            total: result.pagination.total,
            pages: result.pagination.pages
          }));
        }
      } else {
        setAppointmentsError(result.message || 'Lỗi khi tải lịch sử cuộc hẹn');
      }
    } catch (error) {
      setAppointmentsError('Lỗi khi tải lịch sử cuộc hẹn');
    } finally {
      setAppointmentsLoading(false);
    }
  };

  const refreshAppointments = () => {
    setAppointmentsPagination(prev => ({ ...prev, page: 1 }));
    fetchAppointments(1);
  };

  const loadMoreAppointments = () => {
    if (appointmentsPagination.page < appointmentsPagination.pages && !appointmentsLoading) {
      fetchAppointments(appointmentsPagination.page + 1);
    }
  };

  const handleScroll = (event) => {
    const { layoutMeasurement, contentOffset, contentSize } = event.nativeEvent;
    const paddingToBottom = 20;

    // Only load more if not already loading and there are more pages
    if (
      !appointmentsLoading &&
      appointmentsPagination.page < appointmentsPagination.pages &&
      layoutMeasurement.height + contentOffset.y >= contentSize.height - paddingToBottom
    ) {
      loadMoreAppointments();
    }
  };

  const canCancelAppointment = (appointment) => {
    if (appointment.status !== 'pending') return false;
    const appointmentTime = new Date(appointment.scheduledTime);
    const now = new Date();
    const twoHoursFromNow = new Date(now.getTime() + 2 * 60 * 60 * 1000);
    return appointmentTime > twoHoursFromNow;
  };

  const canRateAppointment = (appointment) => {
    return appointment.status === 'completed' && !appointment.feedback;
  };

  const handleCancelAppointment = (appointmentId) => {
    Alert.alert(
      'Xác nhận hủy cuộc hẹn',
      'Bạn có chắc chắn muốn hủy cuộc hẹn này?',
      [
        { text: 'Đóng', style: 'cancel' },
        {
          text: 'Hủy cuộc hẹn',
          style: 'destructive',
          onPress: async () => {
            try {
              // Gọi API hủy cuộc hẹn (cần thêm vào service nếu chưa có)
              await cancelAppointment(appointmentId);
              setSuccessMessage('Hủy cuộc hẹn thành công');
              fetchAppointments();
            } catch (error) {
              Alert.alert('Lỗi', error.message || 'Lỗi khi hủy cuộc hẹn');
            }
          },
        },
      ]
    );
  };

  const handleRateAppointment = (appointment) => {
    setSelectedAppointment(appointment);
    setRating(5);
    setComments('');
    setShowRatingModal(true);
  };

  const submitRating = async () => {
    if (!selectedAppointment) return;
    setSubmittingRating(true);
    try {
      await rateAppointment({
        appointmentId: selectedAppointment._id,
        rating,
        comments,
      });
      setShowRatingModal(false);
      setSuccessMessage('Đánh giá thành công!');
      fetchAppointments();
    } catch (error) {
      Alert.alert('Lỗi', error.message || 'Lỗi khi gửi đánh giá');
    } finally {
      setSubmittingRating(false);
    }
  };

  const formatDateTime = (dateTime) => {
    try {
      return new Date(dateTime).toLocaleString('vi-VN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch (error) {
      return '---';
    }
  };

  const safeString = (value) => {
    try {
      if (value === null || value === undefined) {
        console.log('[safeString] Null/undefined detected:', value);
        return '---';
      }
      if (typeof value === 'object' && !Array.isArray(value)) {
        console.log('[safeString] Object detected:', value);
        return '---';
      }
      if (Array.isArray(value)) {
        console.log('[safeString] Array detected:', value);
        return '---';
      }
      const result = String(value);
      console.log('[safeString] Success:', value, '->', result);
      return result;
    } catch (error) {
      console.log('[safeString] Error:', error, 'Input:', value);
      return '---';
    }
  };

  // Profile editing functions
  const handleEditProfile = () => {
    setEditingProfile({
      name: user.name || '',
      gender: user.gender || '',
      dateOfBirth: user.dateOfBirth ? new Date(user.dateOfBirth).toISOString().split('T')[0] : '',
      ageGroup: user.ageGroup || ''
    });
    setShowEditProfileModal(true);
  };

  const handleUpdateProfile = async () => {
    if (!editingProfile.name.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập họ và tên');
      return;
    }

    setProfileLoading(true);
    try {
      const response = await axiosInstance.put('/user/profile', editingProfile);
      if (response.data.success) {
        Alert.alert('Thành công', 'Cập nhật thông tin thành công!');
        setShowEditProfileModal(false);
        // Refresh user data
        // You might need to implement a way to refresh user data in AuthContext
      } else {
        Alert.alert('Lỗi', response.data.message || 'Cập nhật thất bại');
      }
    } catch (error) {
      Alert.alert('Lỗi', error.response?.data?.message || 'Cập nhật thất bại');
    } finally {
      setProfileLoading(false);
    }
  };

  const handleChangePassword = async () => {
    if (!passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword) {
      Alert.alert('Lỗi', 'Vui lòng điền đầy đủ thông tin');
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      Alert.alert('Lỗi', 'Mật khẩu xác nhận không khớp');
      return;
    }

    if (passwordData.newPassword.length < 6) {
      Alert.alert('Lỗi', 'Mật khẩu mới phải có ít nhất 6 ký tự');
      return;
    }

    setPasswordLoading(true);
    try {
      const response = await axiosInstance.patch('/user/change-password', {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      });
      if (response.data.success) {
        Alert.alert('Thành công', 'Đổi mật khẩu thành công!');
        setShowChangePasswordModal(false);
        setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      } else {
        Alert.alert('Lỗi', response.data.message || 'Đổi mật khẩu thất bại');
      }
    } catch (error) {
      Alert.alert('Lỗi', error.response?.data?.message || 'Đổi mật khẩu thất bại');
    } finally {
      setPasswordLoading(false);
    }
  };

  const getAgeGroupLabel = (ageGroup) => {
    const labels = {
      students: 'Học sinh (6-18 tuổi)',
      'university-students': 'Sinh viên (18-25 tuổi)',
      parents: 'Phụ huynh',
      teachers: 'Giáo viên',
      adults: 'Người lớn (25-60 tuổi)',
      elderly: 'Người cao tuổi (60+ tuổi)',
      other: 'Khác',
    };
    return labels[ageGroup] || ageGroup;
  };

  if (!user) return null;

  const userInfo = {
    name: user.name || "Chưa cập nhật",
    email: user.email || "Chưa cập nhật",

    joinDate: user.createdAt
      ? new Date(user.createdAt).toLocaleDateString()
      : "",
    completedCourses: user.completedCourses || 0,
    completedSurveys: user.completedSurveys || 0,
    certificates: user.certificates?.length || 0,
  };

  const menuItems = [
    {
      id: "edit-profile",
      title: "Chỉnh sửa thông tin cá nhân",
      icon: "✏️",
      action: () => handleEditProfile(),
    },
    {
      id: "change-password",
      title: "Đổi mật khẩu",
      icon: "🔐",
      action: () => setShowChangePasswordModal(true),
    },
    {
      id: "appointments",
      title: "Lịch sử đặt lịch tư vấn",
      icon: "📅",
      action: () => setShowAppointments(true),
    },
    {
      id: "refund-requests",
      title: "Yêu cầu hoàn tiền",
      icon: "💰",
      action: () => {
        navigation.navigate("MyRefundRequests");
      },
    },
    {
      id: "3",
      title: "Lịch sử hoạt động",
      icon: "📈",
      action: () => {
        navigation.navigate("ActivityHistory");
      },
    },
    {
      id: "2",
      title: "Đăng xuất",
      icon: "🚪",
      action: () => {
        Alert.alert("Đăng xuất", "Bạn có chắc chắn muốn đăng xuất?", [
          { text: "Hủy", style: "cancel" },
          {
            text: "Đăng xuất",
            style: "destructive",
            onPress: async () => {
              await logout();
              navigation.replace("Login");
            },
          },
        ]);
      },
    },
  ];

  if (showAppointments) {
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl
              refreshing={appointmentsLoading}
              onRefresh={refreshAppointments}
              colors={['#5966c0']}
              tintColor="#5966c0"
            />
          }
          onScroll={handleScroll}
          scrollEventThrottle={16}
        >
          <TouchableOpacity onPress={() => setShowAppointments(false)} style={{ marginBottom: 16 }}>
            <Text style={{ color: '#5966c0', fontWeight: 'bold', fontSize: 16 }}>← Quay lại</Text>
          </TouchableOpacity>
          <View style={styles.menuSection}>
            <Text style={styles.sectionTitle}>Lịch sử đặt lịch tư vấn</Text>

            {appointmentsLoading ? (
              <View style={{ alignItems: 'center', padding: 16 }}>
                <ActivityIndicator size="small" color="#5966c0" />
              </View>
            ) : appointmentsError ? (
              <Text style={{ color: 'red', padding: 16 }}>{appointmentsError}</Text>
            ) : appointments.length === 0 ? (
              <View style={{ alignItems: 'center', padding: 16 }}>
                <Ionicons name="calendar-outline" size={48} color="#ccc" style={{ marginBottom: 10 }} />
                <Text style={{ fontSize: 16, color: '#666', marginBottom: 5 }}>
                  Bạn chưa có cuộc hẹn nào
                </Text>
                <TouchableOpacity
                  style={{ marginTop: 10, backgroundColor: '#5966c0', padding: 10, borderRadius: 8 }}
                  onPress={() => navigation.navigate('Consultations')}
                >
                  <Text style={{ color: '#fff' }}>Tìm chuyên viên</Text>
                </TouchableOpacity>
              </View>
            ) : (
              appointments.map((appointment, index) => (
                <View key={`${appointment._id}-${index}`} style={styles.appointmentCard}>
                  <View style={styles.appointmentHeader}>
                    <Image
                      source={{ uri: appointment.consultantId?.userId?.avatarUrl?.trim() || 'https://static.vecteezy.com/system/resources/thumbnails/020/765/399/small_2x/default-profile-account-unknown-icon-black-silhouette-free-vector.jpg' }}
                      style={styles.consultantAvatar}
                    />
                    <View style={{ flex: 1, marginLeft: 12 }}>
                      <Text style={{ fontWeight: 'bold', fontSize: 16 }}>{safeString(appointment.consultantId?.userId?.name)}</Text>
                      <Text style={{ color: '#666' }}>{safeString(appointment.consultantId?.qualifications?.degree)}</Text>
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={{
                        backgroundColor: statusColors[appointment.status],
                        color: '#fff',
                        borderRadius: 8,
                        paddingHorizontal: 8,
                        paddingVertical: 2,
                        fontSize: 12,
                        overflow: 'hidden',
                      }}>{safeString(statusLabels[appointment.status])}</Text>
                    </View>
                  </View>
                  <View style={styles.appointmentDetails}>
                    <Text style={styles.detailText}>Thời gian: {safeString(formatDateTime(appointment.scheduledTime))}</Text>
                    {appointment.sessionPrice?.amount && (
                      <View style={{ flexDirection: 'row' }}>
                        <Text style={styles.detailText}>Giá ca tư vấn: </Text>
                        <Text style={[styles.detailText, { color: '#4CAF50', fontWeight: 'bold' }]}>
                          {safeString(appointment.sessionPrice.amount.toLocaleString('vi-VN'))} VND
                        </Text>
                      </View>
                    )}
                    {appointment.clientNotes && (
                      <Text style={styles.detailText}>Ghi chú: {safeString(appointment.clientNotes)}</Text>
                    )}
                  </View>
                  {/* Feedback */}
                  {appointment.feedback && (
                    <View style={styles.feedbackBox}>
                      <Text style={{ fontWeight: 'bold' }}>Đánh giá của bạn:</Text>
                      <View style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 4 }}>
                        {[1, 2, 3, 4, 5].map(i => (
                          <Ionicons
                            key={i}
                            name={i <= appointment.feedback.rating ? 'star' : 'star-outline'}
                            size={18}
                            color={i <= appointment.feedback.rating ? '#FFD700' : '#ccc'}
                          />
                        ))}
                        <Text style={{ marginLeft: 6 }}>({safeString(appointment.feedback.rating)}/5)</Text>
                      </View>
                      {appointment.feedback.comments ? (
                        <Text style={{ fontStyle: 'italic', color: '#555' }}>
                          "{safeString(appointment.feedback.comments)}"
                        </Text>
                      ) : null}
                      <Text style={{ color: '#888', fontSize: 12 }}>Đánh giá ngày: {safeString(formatDateTime(appointment.feedback.submittedDate))}</Text>
                    </View>
                  )}
                  {/* Actions */}
                  <View style={styles.appointmentActions}>
                    <TouchableOpacity
                      style={styles.actionBtn}
                      onPress={() => {
                        console.log('[ProfileScreen] Appointment data:', JSON.stringify(appointment, null, 2));
                        console.log('[ProfileScreen] Setting detailAppointment:', appointment);
                        setDetailAppointment(appointment);
                        setTimeout(() => {
                          setShowDetailModal(true);
                        }, 100);
                      }}
                    >
                      <Text style={{ color: '#1976d2' }}>Chi tiết</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.actionBtn}
                      onPress={() => {
                        setShowAppointments(false);
                        navigation.getParent()?.navigate('ConsultantDetail', { consultant: appointment.consultantId });
                      }}
                    >
                      <Text style={{ color: '#5966c0' }}>Xem chuyên viên</Text>
                    </TouchableOpacity>
                    {canCancelAppointment(appointment) && (
                      <TouchableOpacity
                        style={[styles.actionBtn, { backgroundColor: '#dc3545' }]}
                        onPress={() => handleCancelAppointment(appointment._id)}
                      >
                        <Text style={{ color: '#fff' }}>Hủy cuộc hẹn</Text>
                      </TouchableOpacity>
                    )}
                    {canRateAppointment(appointment) && (
                      <TouchableOpacity
                        style={[styles.actionBtn, { backgroundColor: '#28a745' }]}
                        onPress={() => handleRateAppointment(appointment)}
                      >
                        <Text style={{ color: '#fff' }}>Đánh giá</Text>
                      </TouchableOpacity>
                    )}
                    
                  </View>
                </View>
              ))
            )}

            {/* Pagination */}
            {appointments.length > 0 && (
              <View style={styles.paginationContainer}>
                <Text style={styles.paginationInfo}>
                  Hiển thị {appointments.length} / {appointmentsPagination.total} cuộc hẹn
                </Text>
                {appointmentsPagination.page < appointmentsPagination.pages && (
                  <View style={styles.loadingMoreContainer}>
                    {appointmentsLoading ? (
                      <ActivityIndicator size="small" color="#5966c0" />
                    ) : (
                      <Text style={styles.loadingMoreText}>Cuộn xuống để tải thêm</Text>
                    )}
                  </View>
                )}
              </View>
            )}
          </View>
        </ScrollView>
        {/* Rating Modal */}
        <Modal
          visible={showRatingModal}
          animationType="slide"
          transparent
          onRequestClose={() => setShowRatingModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.ratingModal}>
              <Text style={{ fontWeight: 'bold', fontSize: 18, marginBottom: 10 }}>Đánh giá cuộc hẹn</Text>
              {selectedAppointment && (
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
                  <Image
                    source={{ uri: selectedAppointment.consultantId?.userId?.avatarUrl?.trim() || 'https://static.vecteezy.com/system/resources/thumbnails/020/765/399/small_2x/default-profile-account-unknown-icon-black-silhouette-free-vector.jpg' }}
                    style={{ width: 40, height: 40, borderRadius: 20, marginRight: 10 }}
                  />
                  <View>
                                          <Text style={{ fontWeight: 'bold' }}>{safeString(selectedAppointment.consultantId?.userId?.name)}</Text>
                                          <Text style={{ color: '#666' }}>{safeString(formatDateTime(selectedAppointment.scheduledTime))}</Text>
                  </View>
                </View>
              )}
              <Text style={{ marginBottom: 6 }}>Đánh giá của bạn:</Text>
              <View style={{ flexDirection: 'row', marginBottom: 10 }}>
                {[1, 2, 3, 4, 5].map(i => (
                  <TouchableOpacity key={i} onPress={() => setRating(i)}>
                    <Ionicons
                      name={i <= rating ? 'star' : 'star-outline'}
                      size={28}
                      color={i <= rating ? '#FFD700' : '#ccc'}
                    />
                  </TouchableOpacity>
                ))}
                <Text style={{ marginLeft: 8 }}>({rating}/5 sao)</Text>
              </View>
              <TextInput
                placeholder="Nhận xét (tùy chọn)"
                value={comments}
                onChangeText={setComments}
                style={styles.textArea}
                multiline
                numberOfLines={4}
              />
              <View style={{ flexDirection: 'row', justifyContent: 'flex-end', marginTop: 10 }}>
                <TouchableOpacity
                  style={[styles.actionBtn, { backgroundColor: '#ccc', marginRight: 8 }]}
                  onPress={() => setShowRatingModal(false)}
                >
                  <Text>Hủy</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionBtn, { backgroundColor: '#4CAF50' }]}
                  onPress={submitRating}
                  disabled={submittingRating}
                >
                  <Text style={{ color: '#fff' }}>{submittingRating ? 'Đang gửi...' : 'Gửi đánh giá'}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
        {/* Detail Modal */}
        <Modal
          visible={!!showDetailModal}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setShowDetailModal(false)}
        >
          <View style={styles.modalOverlay}>
                          <View style={[styles.ratingModal, { minWidth: 320 }]}>
                <Text style={{ fontWeight: 'bold', fontSize: 18, marginBottom: 10 }}>Chi tiết cuộc hẹn</Text>
                {console.log('[Modal] detailAppointment:', detailAppointment)}
                {detailAppointment ? (
                  <View>
                    <Text>Chuyên viên: {safeString(detailAppointment.consultantId?.userId?.name)}</Text>
                <Text>Bằng cấp: {safeString(detailAppointment.consultantId?.qualifications?.degree)}</Text>
                <Text>Số năm kinh nghiệm: {safeString(detailAppointment.consultantId?.experienceYears)}</Text>
                <Text>Thời gian: {safeString(detailAppointment.scheduledTime ? formatDateTime(detailAppointment.scheduledTime) : '---')}</Text>
                <Text>Giá ca tư vấn: {safeString(detailAppointment.sessionPrice?.amount ? detailAppointment.sessionPrice.amount.toLocaleString('vi-VN') + ' VND' : '---')}</Text>
                <Text>Trạng thái cuộc hẹn: {safeString(statusLabels[detailAppointment.status] || '---')}</Text>
                <Text>Hình thức tư vấn: {safeString(
  detailAppointment.consultationType === 'online' ? 'Tư vấn online' :
  detailAppointment.consultationType === 'in-person' ? 'Tư vấn trực tiếp tại trung tâm' :
  detailAppointment.consultationType === 'home' ? 'Tư vấn tại nhà' : '---'
)}</Text>
                
                {/* Map cho in-person */}
                {detailAppointment.consultationType === 'in-person' && (
                  <View>
                    <Text style={{ marginBottom: 6 }}>Địa chỉ trung tâm/cơ quan:</Text>
                    <Text style={{ color: '#1976d2', marginBottom: 6 }}>123 abc, Hồ Chí Minh, Việt Nam</Text>
                    <Text style={{ marginBottom: 6 }}>Bản đồ:</Text>
                    <TouchableOpacity 
                      style={{ backgroundColor: '#f0f0f0', padding: 10, borderRadius: 8, marginBottom: 6 }}
                      onPress={() => {
                        const address = '123 abc, Hồ Chí Minh, Việt Nam';
                        const url = `https://www.google.com/maps?q=${encodeURIComponent(address)}`;
                        Linking.openURL(url);
                      }}
                    >
                      <Text style={{ color: '#1976d2', textAlign: 'center' }}>🗺️ Xem trên Google Maps</Text>
                    </TouchableOpacity>
                  </View>
                )}
                
                {/* Google Meet link cho online */}
                {detailAppointment.consultationType === 'online' && !!detailAppointment.meetingUrl && (
                  <View>
                    <Text style={{ marginBottom: 6 }}>Link phòng họp:</Text>
                    <TouchableOpacity onPress={() => Linking.openURL(safeString(detailAppointment.meetingUrl))}>
                      <Text selectable style={{ color: '#1976d2', marginBottom: 6 }}>{safeString(detailAppointment.meetingUrl)}</Text>
                    </TouchableOpacity>
                  </View>
                )}
                
                {/* Địa chỉ cho home visit */}
                {detailAppointment.consultationType === 'home' && !!detailAppointment.location && (
                  <View>
                    <Text style={{ marginBottom: 6 }}>Địa chỉ tư vấn tại nhà:</Text>
                    <Text style={{ color: '#1976d2', marginBottom: 6 }}>
                      {safeString(typeof detailAppointment.location === 'string' ? detailAppointment.location : (detailAppointment.location ? JSON.stringify(detailAppointment.location) : '---'))}
                    </Text>
                  </View>
                )}
                <Text>Phương thức thanh toán: {safeString(
  detailAppointment.paymentId?.paymentMethod === 'paypal' ? 'PayPal' :
  detailAppointment.paymentId?.paymentMethod === 'cash' ? 'Tiền mặt' : '---'
)}</Text>
                <Text>Trạng thái thanh toán: {safeString(
  detailAppointment.paymentId?.status === 'pending' ? 'Chờ thanh toán' :
  detailAppointment.paymentId?.status === 'completed' ? 'Đã thanh toán' :
  detailAppointment.paymentId?.status === 'refunded' ? 'Đã hoàn tiền' : '---'
)}</Text>
                {!!detailAppointment.clientNotes && (
  <Text style={{ marginTop: 6, fontStyle: 'italic', color: '#555' }}>
    Ghi chú: {safeString(detailAppointment.clientNotes)}
  </Text>
)}
                {detailAppointment.feedback && (
  <View>
    <Text style={{ marginBottom: 6, fontWeight: 'bold' }}>Đánh giá:</Text>
    <Text style={{ marginBottom: 6 }}>Số sao: {safeString(detailAppointment.feedback.rating)}/5</Text>
    {detailAppointment.feedback.comments && (
      <Text style={{ marginBottom: 6 }}>Nhận xét: {safeString(detailAppointment.feedback.comments)}</Text>
    )}
    <Text style={{ marginBottom: 6 }}>Ngày đánh giá: {safeString(formatDateTime(detailAppointment.feedback.submittedDate))}</Text>
  </View>
)}
                
                {detailAppointment.refundRequests && detailAppointment.refundRequests.length > 0 && (
  <View>
    <Text style={{ marginBottom: 6, fontWeight: 'bold' }}>Yêu cầu hoàn tiền:</Text>
    {detailAppointment.refundRequests.map((refund, index) => (
      <Text key={index} style={{ marginBottom: 6 }}>
        {safeString(refund.reason)} - {safeString(refund.status)}
      </Text>
    ))}
  </View>
)}
                {detailAppointment.checkin && (
  <View>
    <Text style={{ marginBottom: 6 }}>Trạng thái checkin: {safeString(detailAppointment.checkin.isCheckedIn ? 'Đã checkin' : 'Chưa checkin')}</Text>
    {detailAppointment.checkin.checkinTime && (
      <Text style={{ marginBottom: 6 }}>Thời gian checkin: {safeString(formatDateTime(detailAppointment.checkin.checkinTime))}</Text>
    )}
    {detailAppointment.checkin.checkinNotes && (
      <Text style={{ marginBottom: 6 }}>Ghi chú checkin: {safeString(detailAppointment.checkin.checkinNotes)}</Text>
    )}
  </View>
)}
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 }}>
                    {detailAppointment.report && (
                      <TouchableOpacity
                        style={[styles.actionBtn, { backgroundColor: '#52c41a' }]}
                        onPress={() => {
                          Alert.alert(
                            'Báo cáo cuộc hẹn',
                            'Tóm tắt: ' + safeString(detailAppointment.report.summary) + '\n\nKhuyến nghị: ' + safeString(detailAppointment.report.recommendations) + '\n\nGhi chú: ' + safeString(detailAppointment.report.notes),
                            [{ text: 'Đóng', style: 'cancel' }]
                          );
                        }}
                      >
                        <Text style={{ color: '#fff' }}>Xem báo cáo</Text>
                      </TouchableOpacity>
                    )}
                    
                    {/* Nút yêu cầu hoàn tiền */}
                    {detailAppointment.paymentId?.paymentMethod === 'paypal' && 
                     detailAppointment.paymentId?.status === 'completed' && 
                     (!detailAppointment.refundRequests || detailAppointment.refundRequests.length === 0) && (
                      <TouchableOpacity
                        style={[styles.actionBtn, { backgroundColor: '#faad14' }]}
                        onPress={() => {
                          Alert.alert(
                            'Yêu cầu hoàn tiền',
                            'Bạn có muốn tạo yêu cầu hoàn tiền cho cuộc hẹn này?',
                            [
                              { text: 'Hủy', style: 'cancel' },
                              {
                                text: 'Tạo yêu cầu',
                                onPress: () => {
                                  // Navigate to refund request creation
                                  setShowDetailModal(false);
                                  navigation.navigate('CreateRefundRequest', { 
                                    appointmentId: detailAppointment._id,
                                    paymentId: detailAppointment.paymentId._id,
                                    amount: detailAppointment.sessionPrice?.amount
                                  });
                                }
                              }
                            ]
                          );
                        }}
                      >
                        <Text style={{ color: '#fff' }}>Yêu cầu hoàn tiền</Text>
                      </TouchableOpacity>
                    )}
                    
                    <TouchableOpacity
                      style={[styles.actionBtn, { backgroundColor: '#ccc' }]}
                      onPress={() => setShowDetailModal(false)}
                    >
                      <Text>Đóng</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ) : (
                <Text>Không có thông tin chi tiết</Text>
              )}
            </View>
          </View>
        </Modal>
        {/* Success Message */}
        {/* {successMessage ? (
          <View style={styles.successMessageBox}>
            <Text style={{ color: '#fff' }}>{successMessage}</Text>
          </View>
        ) : null} */}
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <HeaderBack title="Hồ sơ cá nhân" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* User Info Section */}
        <View style={styles.userSection}>
          <View style={styles.avatarContainer}>
            <Text style={styles.avatarText}>👤</Text>
          </View>
          <Text style={styles.userName}>{userInfo.name}</Text>
          <Text style={styles.userEmail}>{userInfo.email}</Text>
          <Text style={styles.userPhone}>{userInfo.phone}</Text>
        </View>


        {/* Menu Section */}
        <View style={styles.menuSection}>
          <Text style={styles.sectionTitle}>Tùy chọn</Text>
          {menuItems.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.menuItem}
              onPress={item.action}
            >
              <Text style={styles.menuIcon}>{item.icon}</Text>
              <Text style={styles.menuTitle}>{item.title}</Text>
              <Text style={styles.menuArrow}>›</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* App Info */}
        <View style={styles.appInfo}>
          <Text style={styles.appVersion}>WDP Mobile v1.0.0</Text>
          <Text style={styles.appDescription}>Ứng dụng phòng chống ma túy</Text>
        </View>
      </ScrollView>

      {/* Edit Profile Modal */}
      <Modal
        visible={showEditProfileModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowEditProfileModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Chỉnh sửa thông tin cá nhân</Text>

            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Họ và tên</Text>
              <TextInput
                style={styles.modalInput}
                value={editingProfile.name}
                onChangeText={(text) => setEditingProfile(prev => ({ ...prev, name: text }))}
                placeholder="Nhập họ và tên"
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Giới tính</Text>
              <View style={styles.pickerWrapper}>
                <TouchableOpacity
                  style={styles.pickerButton}
                  onPress={() => {
                    Alert.alert(
                      'Chọn giới tính',
                      '',
                      [
                        { text: 'Nam', onPress: () => setEditingProfile(prev => ({ ...prev, gender: 'Nam' })) },
                        { text: 'Nữ', onPress: () => setEditingProfile(prev => ({ ...prev, gender: 'Nữ' })) },
                        { text: 'Khác', onPress: () => setEditingProfile(prev => ({ ...prev, gender: 'Khác' })) },
                        { text: 'Hủy', style: 'cancel' }
                      ]
                    );
                  }}
                >
                  <Text style={styles.pickerText}>{editingProfile.gender || 'Chọn giới tính'}</Text>
                  <Ionicons name="chevron-down" size={20} color="#666" />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Ngày sinh</Text>
              <TextInput
                style={styles.modalInput}
                value={editingProfile.dateOfBirth}
                onChangeText={(text) => setEditingProfile(prev => ({ ...prev, dateOfBirth: text }))}
                placeholder="YYYY-MM-DD"
              />
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setShowEditProfileModal(false)}
              >
                <Text style={styles.cancelButtonText}>Hủy</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton]}
                onPress={handleUpdateProfile}
                disabled={profileLoading}
              >
                {profileLoading ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <Text style={styles.saveButtonText}>Lưu</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Change Password Modal */}
      <Modal
        visible={showChangePasswordModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowChangePasswordModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Đổi mật khẩu</Text>

            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Mật khẩu hiện tại</Text>
              <TextInput
                style={styles.modalInput}
                value={passwordData.currentPassword}
                onChangeText={(text) => setPasswordData(prev => ({ ...prev, currentPassword: text }))}
                placeholder="Nhập mật khẩu hiện tại"
                secureTextEntry
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Mật khẩu mới</Text>
              <TextInput
                style={styles.modalInput}
                value={passwordData.newPassword}
                onChangeText={(text) => setPasswordData(prev => ({ ...prev, newPassword: text }))}
                placeholder="Nhập mật khẩu mới"
                secureTextEntry
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Xác nhận mật khẩu mới</Text>
              <TextInput
                style={styles.modalInput}
                value={passwordData.confirmPassword}
                onChangeText={(text) => setPasswordData(prev => ({ ...prev, confirmPassword: text }))}
                placeholder="Nhập lại mật khẩu mới"
                secureTextEntry
              />
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setShowChangePasswordModal(false)}
              >
                <Text style={styles.cancelButtonText}>Hủy</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton]}
                onPress={handleChangePassword}
                disabled={passwordLoading}
              >
                {passwordLoading ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <Text style={styles.saveButtonText}>Đổi mật khẩu</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  scrollContent: {
    padding: 20,
  },
  userSection: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
    alignItems: "center",
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#e8f5e8",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 15,
  },
  avatarText: {
    fontSize: 40,
  },
  userName: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 5,
  },
  userEmail: {
    fontSize: 14,
    color: "#666",
    marginBottom: 3,
  },
  userPhone: {
    fontSize: 14,
    color: "#666",
  },

  menuSection: {
    backgroundColor: "#fff",
    borderRadius: 12,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    padding: 20,
    paddingBottom: 10,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  menuIcon: {
    fontSize: 24,
    marginRight: 15,
  },
  menuTitle: {
    flex: 1,
    fontSize: 16,
    color: "#333",
  },
  menuArrow: {
    fontSize: 18,
    color: "#ccc",
  },
  appInfo: {
    alignItems: "center",
    padding: 20,
  },
  appVersion: {
    fontSize: 14,
    color: "#666",
    marginBottom: 5,
  },
  appDescription: {
    fontSize: 12,
    color: "#999",
  },
  appointmentCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  appointmentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  consultantAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#eee',
  },
  appointmentDetails: {
    marginBottom: 8,
  },
  detailText: {
    fontSize: 14,
    color: '#333',
    marginBottom: 2,
  },
  feedbackBox: {
    backgroundColor: '#f6f6f6',
    borderRadius: 8,
    padding: 8,
    marginBottom: 8,
  },
  appointmentActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  actionBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#eee',
    marginRight: 8,
    marginBottom: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  ratingModal: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    width: '85%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
  },
  textArea: {
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 8,
    padding: 8,
    minHeight: 60,
    textAlignVertical: 'top',
    marginTop: 6,
  },
  successMessageBox: {
    position: 'absolute',
    bottom: 30,
    left: 20,
    right: 20,
    backgroundColor: '#4CAF50',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    zIndex: 100,
  },
  paginationContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 20,
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    marginTop: 10,
  },
  paginationInfo: {
    fontSize: 14,
    color: '#666',
  },
  loadMoreButton: {
    backgroundColor: '#5966c0',
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 8,
  },
  loadMoreText: {
    fontSize: 14,
    color: '#5966c0',
    fontWeight: 'bold',
  },
  loadingMoreContainer: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  loadingMoreText: {
    fontSize: 14,
    color: '#5966c0',
    fontWeight: 'bold',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    width: '90%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 20,
  },
  inputContainer: {
    marginBottom: 15,
  },
  inputLabel: {
    fontSize: 16,
    color: '#555',
    marginBottom: 5,
  },
  modalInput: {
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    fontSize: 16,
    color: '#333',
  },
  pickerWrapper: {
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pickerText: {
    fontSize: 16,
    color: '#333',
    marginRight: 5,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 20,
  },
  modalButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  saveButton: {
    backgroundColor: '#5966c0',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  cancelButton: {
    backgroundColor: '#dc3545',
  },
  cancelButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default ProfileScreen;
