import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Dimensions,
  StatusBar,
  Alert,
  Modal,
  ActivityIndicator,
  TextInput,
  Linking,
  WebView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import HeaderBack from '../components/HeaderBack';
import { 
  getConsultantDetail, 
  getConsultantAvailability, 
  bookAppointment, 
  createAppointmentPayment 
} from '../services/consultantService';
import DateTimePicker from '@react-native-community/datetimepicker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import SelectConsultationTypeScreen from '../screens/SelectConsultationTypeScreen';
import { GooglePlacesAutocomplete } from 'react-native-google-places-autocomplete';

const { width, height } = Dimensions.get('window');

const ConsultantDetailScreen = ({ route, navigation }) => {
  // Nhận consultantId từ route.params (có thể là consultant._id hoặc id)
  const consultantParam = route.params?.consultant;
  const consultantId = route.params?.consultantId || consultantParam?._id || consultantParam?.id || consultantParam;
  // Nhận consultationType và homeAddress từ route.params
  const consultationType = route.params?.consultationType;
  const homeAddress = route.params?.homeAddress;

  console.log('[ConsultantDetailScreen] Route params:', route.params);
  console.log('[ConsultantDetailScreen] consultationType:', consultationType);
  console.log('[ConsultantDetailScreen] homeAddress:', homeAddress);

  const [data, setData] = useState(null); // { consultant, workingHours, reviews, stats }
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [bookingDate, setBookingDate] = useState(null); // ngày chọn dạng YYYY-MM-DD
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [slots, setSlots] = useState([]); // slot động từ API
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [slotError, setSlotError] = useState(null);
  const [selectedSlots, setSelectedSlots] = useState([]); // [{_id, startTime, endTime, ...}]
  const [dayStatus, setDayStatus] = useState('working');
  const [dayMessage, setDayMessage] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);
  const [clientNotes, setClientNotes] = useState('');

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setError(null);
    
    console.log('[ConsultantDetailScreen] Loading consultant with ID:', consultantId);
    
    if (!consultantId) {
      console.log('[ConsultantDetailScreen] No consultantId provided');
      setError('Không tìm thấy ID chuyên gia');
      setLoading(false);
      return;
    }
    
    getConsultantDetail(consultantId)
      .then(res => {
        console.log('[ConsultantDetailScreen] Consultant detail response:', res);
        if (isMounted) {
          setData(res.data);
        }
      })
      .catch(err => {
        console.log('[ConsultantDetailScreen] Error loading consultant:', err);
        if (isMounted) setError(err.message || 'Lỗi khi tải chi tiết chuyên gia');
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });
    return () => { isMounted = false; };
  }, [consultantId]);

  // Re-fetch slots khi consultationType thay đổi
  useEffect(() => {
    if (bookingDate && consultationType && data?.consultant?._id) {
      const fetchSlotsForType = async (dateStr) => {
        setLoadingSlots(true);
        setSlotError(null);
        setSlots([]);
        setDayStatus('working');
        setDayMessage('');
        try {
          // Truyền consultationType để filter slot phù hợp
          const res = await getConsultantAvailability(data.consultant._id, dateStr, consultationType);
          if (res.success) {
            setDayStatus(res.data?.dayStatus || 'working');
            setSlots(res.data?.slots || []);
            setDayMessage(res.data?.message || '');
          } else {
            setSlots([]);
            setDayStatus('error');
            setDayMessage(res.message || 'Không thể tải lịch làm việc');
          }
        } catch (err) {
          setSlots([]);
          setDayStatus('error');
          setDayMessage(err.message || 'Lỗi khi tải lịch làm việc');
        } finally {
          setLoadingSlots(false);
        }
      };
      fetchSlotsForType(bookingDate);
    }
  }, [consultationType, bookingDate, data?.consultant?._id]);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f8f9fa' }}>
        <ActivityIndicator size="large" color="#4655b9" />
      </View>
    );
  }
  if (error || !data) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f8f9fa' }}>
        <Text style={{ color: 'red', fontSize: 16 }}>{error || 'Không tìm thấy chuyên gia'}</Text>
      </View>
    );
  }

  const consultant = data?.consultant;
  const workingHours = data?.workingHours;
  const reviews = data?.reviews;
  const stats = data?.stats;

  // Kiểm tra nếu không có consultant
  if (!consultant) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f8f9fa' }}>
        <Text style={{ color: 'red', fontSize: 16 }}>Không tìm thấy thông tin chuyên gia</Text>
      </View>
    );
  }



  // Hàm lấy slot động khi chọn ngày
  const fetchSlots = async (dateStr) => {
    if (!data?.consultant?._id) return;
    
    setLoadingSlots(true);
    setSlotError(null);
    setSlots([]);
    setDayStatus('working');
    setDayMessage('');
    try {
      // Truyền consultationType để filter slot phù hợp
      const res = await getConsultantAvailability(data.consultant._id, dateStr, consultationType);
      if (res.success) {
        setDayStatus(res.data?.dayStatus || 'working');
        setSlots(res.data?.slots || []);
        setDayMessage(res.data?.message || '');
      } else {
        setSlots([]);
        setDayStatus('error');
        setDayMessage(res.message || 'Không thể tải lịch làm việc');
      }
    } catch (err) {
      setSlots([]);
      setDayStatus('error');
      setDayMessage(err.message || 'Lỗi khi tải lịch làm việc');
    } finally {
      setLoadingSlots(false);
    }
  };

  // Khi chọn ngày mới
  const onDateChange = (event, selectedDate) => {
    setShowDatePicker(false);
    if (selectedDate) {
      const dateStr = selectedDate.toISOString().slice(0, 10);
      setBookingDate(dateStr);
      fetchSlots(dateStr);
      setSelectedSlots([]); // reset slot đã chọn khi đổi ngày
    }
  };

  // Chọn/bỏ chọn slot
  const handleSlotToggle = (slot) => {
    const isSelected = selectedSlots.some(s => s._id === slot._id);
    if (isSelected) {
      setSelectedSlots(selectedSlots.filter(s => s._id !== slot._id));
    } else {
      setSelectedSlots([...selectedSlots, slot]);
    }
  };

  // Xác nhận đặt lịch (chỉ demo, chưa gọi API thật)
  const handleBookSession = async () => {
    if (!bookingDate || selectedSlots.length === 0) {
      Alert.alert('Vui lòng chọn ngày và ít nhất 1 khung giờ tư vấn');
      return;
    }
    setBookingLoading(true);
    try {
      const scheduledTime = selectedSlots.map(slot => 
        new Date(`${bookingDate}T${slot.startTime}:00`).toISOString()
      );
      const payload = {
        consultantId: data.consultant._id,
        scheduledTime,
        clientNotes,
      };
      const res = await bookAppointment(payload);
      if (res.success) {
        // Bước 2: Tạo thanh toán
        let appointmentId, totalAmount, appointmentIds, appointmentCount;
        if (res.data?.appointments) {
          // Nhiều appointment
          appointmentIds = res.data.appointments.map(apt => apt._id);
          appointmentId = res.data.appointments[0]._id;
          totalAmount = res.data.totalAmount;
          appointmentCount = res.data.appointments.length;
        } else {
          // 1 appointment
          appointmentId = res.data?.appointment?._id || res.data?._id;
          totalAmount = res.data?.appointment?.sessionPrice?.amount || res.data?.sessionPrice?.amount;
          appointmentCount = 1;
          appointmentIds = undefined;
        }
        const paymentRes = await createAppointmentPayment(appointmentId, totalAmount, appointmentIds);
        if (paymentRes.success && paymentRes.data?.approveUrl) {
          // Log approveUrl để kiểm tra deep link
          console.log('PayPal approveUrl:', paymentRes.data.approveUrl);
          // Lưu pending payment vào AsyncStorage
          const paymentData = {
            orderId: paymentRes.data.orderId,
            paymentId: paymentRes.data.paymentId,
            amount: paymentRes.data.totalAmount || totalAmount,
            appointmentCount: paymentRes.data.appointmentCount || appointmentCount,
          };
          await AsyncStorage.setItem('pendingPayment', JSON.stringify(paymentData));
          setShowBookingModal(false);
          Alert.alert('Chuyển sang thanh toán PayPal...', 'Bạn sẽ được chuyển sang PayPal để thanh toán.');
          // Linking.openURL(paymentRes.data.approveUrl);
          handleOpenPayPalWebView(paymentRes.data.approveUrl);
        } else {
          Alert.alert('Lỗi', paymentRes.message || 'Không thể tạo thanh toán');
        }
      } else {
        Alert.alert('Lỗi', res.message || 'Đặt lịch thất bại');
      }
    } catch (err) {
      Alert.alert('Lỗi', err.message || 'Đặt lịch/thanh toán thất bại');
    } finally {
      setBookingLoading(false);
    }
  };

  // Thêm hàm chuyển sang WebView
  const handleOpenPayPalWebView = (approveUrl) => {
    navigation.navigate('PayPalWebView', { approveUrl });
  };

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Ionicons
          key={i}
          name={i <= rating ? "star" : "star-outline"}
          size={16}
          color={i <= rating ? "#FFD700" : "#ccc"}
        />
      );
    }
    return stars;
  };

  const DEGREE_MAP = {
    'bachelor-psychology': 'Cử nhân Tâm lý học',
    'master-psychology': 'Thạc sĩ Tâm lý học',
    'master-social-work': 'Thạc sĩ Công tác xã hội',
    'doctor-psychology': 'Tiến sĩ Tâm lý học',
    'doctor-medicine': 'Bác sĩ',
    'other': 'Khác',
  };
  const getDegreeText = (degree) => DEGREE_MAP[degree] || degree;


  // Thêm map tiếng Việt cho chuyên môn và nhóm tuổi
  const DRUG_SPECIALTY_MAP = {
    'addiction-counseling': 'Tư vấn cai nghiện',
    'prevention-education': 'Giáo dục phòng ngừa',
    'harm-reduction': 'Giảm tác hại',
    'family-therapy': 'Trị liệu gia đình',
    'peer-support': 'Hỗ trợ đồng đẳng',
    'crisis-intervention': 'Can thiệp khủng hoảng',
    'recovery-support': 'Hỗ trợ phục hồi',
    'assessment-specialist': 'Chuyên gia đánh giá',
    'group-therapy': 'Trị liệu nhóm',
  };
  const AGE_GROUP_MAP = {
    'students': 'Học sinh (6-18 tuổi)',
    'university-students': 'Sinh viên (18-25 tuổi)',
    'parents': 'Phụ huynh',
    'teachers': 'Giáo viên',
    'adults': 'Người lớn (25-60 tuổi)',
    'elderly': 'Người cao tuổi (60+ tuổi)',
    'teenagers': 'Thanh thiếu niên',
    'seniors': 'Người cao tuổi',
  };

  const isSlotPast = (slot, selectedDate) => {
    const now = new Date();
    const slotDate = new Date(selectedDate);
    const todayStr = now.toISOString().slice(0, 10);
    if (selectedDate < todayStr) return true; // ngày quá khứ
    if (selectedDate > todayStr) return false; // ngày tương lai
    // Ngày hôm nay: so sánh giờ
    const slotStart = new Date(`${selectedDate}T${slot.startTime}:00`);
    return now > slotStart;
  };


  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#4655b9" />
      
      <HeaderBack
        title="Chi tiết chuyên viên"
        onBack={() => {
          console.log('[ConsultantDetailScreen] Back button pressed');
          console.log('[ConsultantDetailScreen] Can go back:', navigation.canGoBack());
          console.log('[ConsultantDetailScreen] Navigation state:', navigation.getState());
          
          if (navigation.canGoBack()) {
            navigation.goBack();
          } else {
            // Fallback: navigate to home or previous screen
            console.log('[ConsultantDetailScreen] Cannot go back, navigating to Home');
            navigation.navigate('Home');
          }
        }}
      />



      {loading && (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#4CAF50" />
          <Text style={styles.loadingText}>Đang tải thông tin chuyên gia...</Text>
        </View>
      )}

      {error && (
        <View style={styles.centerContainer}>
          <Ionicons name="alert-circle-outline" size={48} color="#ff6b6b" />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity 
            style={styles.retryButton}
            onPress={() => {
              setError(null);
              setLoading(true);
              // Retry loading
              getConsultantDetail(consultantId)
                .then(res => setData(res.data))
                .catch(err => setError(err.message || 'Lỗi khi tải chi tiết chuyên gia'))
                .finally(() => setLoading(false));
            }}
          >
            <Text style={styles.retryButtonText}>Thử lại</Text>
          </TouchableOpacity>
        </View>
      )}

      {!loading && !error && data && (
        <ScrollView 
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          bounces={true}
        >
          {/* Consultant Profile */}
          <View style={styles.profileContainer}>
            <Image 
              source={{ uri: consultant?.userId?.avatarUrl?.trim() || 'https://static.vecteezy.com/system/resources/thumbnails/020/765/399/small_2x/default-profile-account-unknown-icon-black-silhouette-free-vector.jpg' }}
              style={styles.profileImage}
              resizeMode="cover"
            />
            <LinearGradient
              colors={['transparent', 'rgba(0,0,0,0.7)']}
              style={styles.profileOverlay}
            />
            
            <View style={styles.profileInfo}>
              <Text style={styles.consultantName}>{consultant?.userId?.name}</Text>
              <Text style={styles.consultantTitle}>
                {getDegreeText(consultant?.qualifications?.degree)}
              </Text>
              <View style={styles.ratingContainer}>
                <View style={styles.starsContainer}>
                  {renderStars(stats?.averageRating || 0)}
                </View>
                <Text style={styles.ratingText}>
                  {(stats?.averageRating?.toFixed(1) || 0)}/5 ({stats?.totalReviews || 0} đánh giá)
                </Text>
              </View>
            </View>
          </View>

          {/* Content */}
          <View style={styles.contentContainer}>
            {/* Quick Stats */}
            <View style={styles.statsContainer}>
              <View style={styles.statItem}>
                <Ionicons name="time-outline" size={20} color="#666" />
                <Text style={styles.statText}>{consultant?.experienceYears} năm kinh nghiệm</Text>
              </View>
              <View style={styles.statItem}>
                <Ionicons name="people-outline" size={20} color="#666" />
                <Text style={styles.statText}>{stats?.totalAppointments || 0} bệnh nhân</Text>
              </View>
              <View style={styles.statItem}>
                <Ionicons name="checkmark-circle-outline" size={20} color="#666" />
                <Text style={styles.statText}>{consultant?.verification?.isVerified ? 'Đã xác minh' : 'Chưa xác minh'}</Text>
              </View>
            </View>

            {/* Bio */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Giới thiệu</Text>
              <Text style={styles.bioText}>{consultant?.bio}</Text>
            </View>

            {/* Specialties */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Chuyên môn</Text>
              <View style={styles.specialtiesContainer}>
                {consultant?.drugPreventionSpecialties?.map((specialty, index) => (
                  <View key={index} style={styles.specialtyBadge}>
                    <Text style={styles.specialtyText}>
                      {DRUG_SPECIALTY_MAP[specialty] || specialty}
                    </Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Target Age Groups */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Đối tượng tư vấn</Text>
              <View style={styles.ageGroupsContainer}>
                {consultant?.targetAgeGroups?.map((ageGroup, index) => (
                  <View key={index} style={styles.ageGroupBadge}>
                    <Text style={styles.ageGroupText}>
                      {AGE_GROUP_MAP[ageGroup] || ageGroup}
                    </Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Contact Info */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Thông tin liên hệ</Text>
              <View style={styles.contactItem}>
                <Ionicons name="call-outline" size={20} color="#4CAF50" />
                <Text style={styles.contactText}>{consultant?.contactInfo?.phone}</Text>
              </View>
              <View style={styles.contactItem}>
                <Ionicons name="mail-outline" size={20} color="#2196F3" />
                <Text style={styles.contactText}>{consultant?.contactInfo?.email}</Text>
              </View>
            </View>

            {/* Pricing */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Phí tư vấn</Text>
              <View style={styles.pricingCard}>
                <Text style={styles.priceLabel}>Tại trung tâm:</Text>
                <Text style={styles.priceText}>
                  {consultant?.sessionPrices?.inPerson?.amount
                    ? consultant.sessionPrices.inPerson.amount.toLocaleString() + ' VND'
                    : 'Chưa cập nhật'}
                </Text>
                <Text style={styles.priceLabel}>Trực tuyến:</Text>
                <Text style={styles.priceText}>
                  {consultant?.sessionPrices?.online?.amount
                    ? consultant.sessionPrices.online.amount.toLocaleString() + ' VND'
                    : 'Chưa cập nhật'}
                </Text>
                <Text style={styles.priceLabel}>Tại nhà:</Text>
                <Text style={styles.priceText}>
                  {consultant?.sessionPrices?.home?.amount
                    ? consultant.sessionPrices.home.amount.toLocaleString() + ' VND'
                    : 'Chưa cập nhật'}
                </Text>
              </View>
            </View>

            {/* Hiển thị địa chỉ tư vấn tại nhà nếu có */}
            {(() => {
              if (consultationType === 'home' && homeAddress) {
                console.log('[ConsultantDetailScreen][RENDER] Hiển thị địa chỉ tại nhà:', homeAddress.fullAddress);
              }
              return null;
            })()}
            {consultationType === 'home' && homeAddress && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Địa chỉ tư vấn tại nhà</Text>
                <View style={styles.addressCard}>
                  <Ionicons name="location-outline" size={20} color="#4CAF50" style={{ marginRight: 8 }} />
                  <Text style={styles.addressText}>{homeAddress.fullAddress}</Text>
                </View>
              </View>
            )}

          

            {/* Book Session Button */}
            {(() => {
              console.log('[ConsultantDetailScreen] Rendering book button');
              console.log('[ConsultantDetailScreen] consultant exists:', !!consultant);
              console.log('[ConsultantDetailScreen] consultationType:', consultationType);
              return (
                <TouchableOpacity 
                  style={styles.bookButton} 
                  onPress={() => {
                    console.log('[ConsultantDetailScreen] Book button pressed');
                    console.log('[ConsultantDetailScreen] consultant:', !!consultant);
                    console.log('[ConsultantDetailScreen] consultationType:', consultationType);
                    console.log('[ConsultantDetailScreen] homeAddress:', homeAddress);
                    
                    if (!consultant) {
                      Alert.alert('Lỗi', 'Không thể tải thông tin chuyên gia');
                      return;
                    }
                    
                    // Kiểm tra xem đã có consultationType chưa
                    if (consultationType) {
                      // Nếu đã có consultationType, chuyển trực tiếp sang BookingPage
                      console.log('[ConsultantDetailScreen] navigate to BookingPage', { 
                        consultant, 
                        consultationType, 
                        homeAddress 
                      });
                      navigation.navigate('BookingPage', { 
                        consultant, 
                        consultationType, 
                        homeAddress 
                      });
                    } else {
                      // Nếu chưa có consultationType, chuyển sang SelectConsultationType
                      console.log('[ConsultantDetailScreen] navigate to SelectConsultationType', { consultant });
                      navigation.navigate('SelectConsultationType', { consultant });
                    }
                  }}
                >
                  <Text style={styles.bookButtonText}>Đặt lịch tư vấn</Text>
                </TouchableOpacity>
              );
            })()}
          </View>
        </ScrollView>
      )}

      {/* Booking Modal */}
      <Modal
        visible={showBookingModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowBookingModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Đặt lịch tư vấn</Text>
              <TouchableOpacity 
                onPress={() => setShowBookingModal(false)}
                style={styles.closeButton}
              >
                <Ionicons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalBody}>
              {/* Chọn ngày động */}
              <View style={styles.selectionSection}>
                <Text style={styles.selectionTitle}>Chọn ngày</Text>
                <TouchableOpacity onPress={() => setShowDatePicker(true)} style={styles.dateButton}>
                  <Text style={styles.dateText}>{bookingDate || 'Chọn ngày'}</Text>
                </TouchableOpacity>
                {showDatePicker && (
                  <DateTimePicker
                    value={bookingDate ? new Date(bookingDate) : new Date()}
                    mode="date"
                    display="default"
                    minimumDate={new Date()}
                    onChange={onDateChange}
                  />
                )}
              </View>
              {/* Hiển thị trạng thái ngày */}
              {dayStatus !== 'working' && (
                <View style={{ marginBottom: 10 }}>
                  <Text style={{ color: '#888', textAlign: 'center' }}>{dayMessage}</Text>
                </View>
              )}
              {/* Hiển thị slot động */}
              {bookingDate && dayStatus === 'working' && (
                <View style={styles.selectionSection}>
                  <Text style={styles.selectionTitle}>Chọn khung giờ</Text>
                  {loadingSlots ? (
                    <ActivityIndicator size="small" color="#4655b9" />
                  ) : slots.length === 0 ? (
                    <Text style={{ color: '#888', textAlign: 'center' }}>Không có khung giờ nào</Text>
                  ) : (
                    <View style={styles.timeContainer}>
                      {slots.map((slot, idx) => {
                        const isSelected = selectedSlots.some(s => s._id === slot._id);
                        let slotColor = '#eee';
                        let textColor = isSelected ? '#fff' : '#222';
                        let statusText = '';
                        let isBookable = false;
                        // Tính toán quá giờ nếu là ngày hôm nay
                        if (slot.status === 'available') {
                          if (bookingDate === new Date().toISOString().slice(0, 10)) {
                            // slot.startTime dạng '08:00'
                            const [slotHour, slotMin] = slot.startTime.split(':').map(Number);
                            const now = new Date();
                            if (now.getHours() < slotHour || (now.getHours() === slotHour && now.getMinutes() < slotMin)) {
                              isBookable = true;
                            } else {
                              // Đã quá giờ
                              slotColor = '#999';
                              statusText = 'Đã quá giờ';
                            }
                          } else {
                            // Ngày tương lai
                            isBookable = true;
                          }
                        }
                        if (slot.status === 'available' && isBookable) {
                          slotColor = isSelected ? '#4655b9' : '#4CAF50';
                          statusText = isSelected ? 'Đã chọn' : 'Có thể đặt';
                        } else if (slot.status === 'booked') {
                          slotColor = '#f44336';
                          textColor = '#fff';
                          statusText = 'Đã đặt';
                        } else if (slot.status === 'not-working') {
                          slotColor = '#bbb';
                          statusText = 'Không làm việc';
                        } else if (slot.status === 'expired') {
                          slotColor = '#999';
                          statusText = 'Đã quá giờ';
                        }
                        return (
                          <TouchableOpacity
                            key={slot._id}
                            style={[styles.timeButton, { backgroundColor: slotColor, borderWidth: isSelected ? 2 : 0, borderColor: '#4655b9' }]}
                            disabled={!(slot.status === 'available' && isBookable)}
                            onPress={() => handleSlotToggle(slot)}
                          >
                            <Text style={[styles.timeText, { color: textColor }]}>
                              {slot.startTime} - {slot.endTime}
                            </Text>
                            <Text style={{ fontSize: 11, color: textColor }}>{statusText}</Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  )}
                </View>
              )}
              {/* Tổng hợp slot đã chọn */}
              {selectedSlots.length > 0 && (
                <View style={{ marginTop: 10, alignItems: 'center' }}>
                  <Text style={{ fontWeight: 'bold', marginBottom: 4 }}>Khung giờ đã chọn:</Text>
                  {selectedSlots.map((slot, idx) => (
                    <Text key={slot._id} style={{ color: '#4655b9', fontSize: 15 }}>
                      {slot.startTime} - {slot.endTime} ({bookingDate})
                    </Text>
                  ))}
                </View>
              )}
              {/* Ghi chú khách hàng */}
              <View style={{ marginTop: 10 }}>
                <Text style={{ fontWeight: 'bold', marginBottom: 4 }}>Ghi chú (tuỳ chọn):</Text>
                <TextInput
                  style={{ borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 8, minHeight: 40 }}
                  placeholder="Mô tả vấn đề hoặc yêu cầu đặc biệt..."
                  value={clientNotes}
                  onChangeText={setClientNotes}
                  multiline
                />
              </View>
            </ScrollView>
            <View style={styles.modalFooter}>
              <TouchableOpacity 
                style={styles.cancelButton}
                onPress={() => setShowBookingModal(false)}
              >
                <Text style={styles.cancelButtonText}>Hủy</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.confirmButton}
                onPress={handleBookSession}
                disabled={bookingLoading}
              >
                <Text style={styles.confirmButtonText}>{bookingLoading ? 'Đang đặt...' : 'Xác nhận đặt lịch'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  scrollView: {
    flex: 1,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 15,
  },
  headerButton: {
    padding: 5,
  },
  profileContainer: {
    height: height * 0.35,
    position: 'relative',
  },
  profileImage: {
    width: '100%',
    height: '100%',
  },
  profileOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 100,
  },
  profileInfo: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
  },
  consultantName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 5,
  },
  consultantTitle: {
    fontSize: 16,
    color: '#E3F2FD',
    marginBottom: 10,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  starsContainer: {
    flexDirection: 'row',
    marginRight: 10,
  },
  ratingText: {
    fontSize: 14,
    color: '#E3F2FD',
  },
  contentContainer: {
    padding: 20,
    backgroundColor: '#fff',
    marginTop: -20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    marginBottom: 20,
  },
  statItem: {
    alignItems: 'center',
    gap: 5,
  },
  statText: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  section: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  bioText: {
    fontSize: 14,
    lineHeight: 22,
    color: '#666',
  },
  specialtiesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  specialtyBadge: {
    backgroundColor: '#E8F5E8',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  specialtyText: {
    color: '#4CAF50',
    fontSize: 12,
    fontWeight: '500',
  },
  ageGroupsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  ageGroupBadge: {
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  ageGroupText: {
    color: '#2196F3',
    fontSize: 12,
    fontWeight: '500',
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    gap: 10,
  },
  contactText: {
    fontSize: 14,
    color: '#333',
  },
  pricingCard: {
    backgroundColor: '#F8F9FA',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
  },
  priceText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  priceLabel: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
  },
  bookButton: {
    marginTop: 20,
    backgroundColor: '#4655b9',
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 20,
  },
  bookGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    borderRadius: 12,
    gap: 10,
  },
  bookButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: height * 0.8,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    padding: 5,
  },
  modalBody: {
    padding: 20,
  },
  selectionSection: {
    marginBottom: 25,
  },
  selectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  dateButton: {
    backgroundColor: '#f8f9fa',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    minWidth: 80,
  },
  dateText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  selectedDateButton: {
    backgroundColor: '#5966c0',
  },
  selectedDateText: {
    color: '#fff',
  },
  dateSubText: {
    fontSize: 10,
    color: '#999',
    marginTop: 2,
  },
  selectedDateSubText: {
    color: '#E3F2FD',
  },
  timeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  timeButton: {
    backgroundColor: '#f8f9fa',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  selectedTimeButton: {
    backgroundColor: '#5966c0',
  },
  timeText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  selectedTimeText: {
    color: '#fff',
  },
  sessionInfo: {
    backgroundColor: '#f8f9fa',
    padding: 15,
    borderRadius: 12,
    marginTop: 20,
  },
  sessionInfoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  sessionInfoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  sessionInfoLabel: {
    fontSize: 14,
    color: '#666',
  },
  sessionInfoValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  modalFooter: {
    flexDirection: 'row',
    padding: 20,
    gap: 15,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  confirmButton: {
    flex: 1,
    backgroundColor: '#5966c0',
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  confirmButtonText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: 'bold',
  },
  pastSlot: { backgroundColor: '#f44336', borderColor: '#f44336', opacity: 0.7 },
  addressCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E8',
    padding: 15,
    borderRadius: 10,
    marginTop: 10,
  },
  addressText: {
    fontSize: 14,
    color: '#4CAF50',
    fontWeight: '500',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
  },
  loadingText: {
    marginTop: 10,
    color: '#666',
    fontSize: 16,
  },
  errorText: {
    color: '#ff6b6b',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 10,
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: '#5966c0',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default ConsultantDetailScreen; 