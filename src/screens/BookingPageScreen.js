import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, TextInput, ScrollView, SafeAreaView } from 'react-native';
import { getConsultantAvailability, bookAppointment, createAppointmentPayment, cancelAppointment } from '../services/consultantService';
import DateTimePicker from '@react-native-community/datetimepicker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Picker } from '@react-native-picker/picker';
import HeaderBack from '../components/HeaderBack';

const PAYMENT_OPTIONS = {
  'online': [{ label: 'PayPal', value: 'paypal' }],
  'in-person': [
    { label: 'PayPal', value: 'paypal' },
    { label: 'Tiền mặt', value: 'cash' }
  ],
  'home': [
    { label: 'PayPal', value: 'paypal' },
    { label: 'Tiền mặt', value: 'cash' }
  ]
};

const BookingPageScreen = ({ navigation, route }) => {
  const { consultant, consultationType, homeAddress } = route.params || {};
  
  console.log('[BookingPageScreen] Route params:', route.params);
  console.log('[BookingPageScreen] consultationType:', consultationType);
  console.log('[BookingPageScreen] homeAddress:', homeAddress);
  // Thay đổi từ selectedSlot (single) thành selectedSlots (array)
  const [selectedSlots, setSelectedSlots] = useState([]);
  const [slots, setSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('paypal');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [anonymousNickname, setAnonymousNickname] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [clientNotes, setClientNotes] = useState('');
  
  // Hàm kiểm tra slot đã qua
  const isSlotPast = (slot, selectedDate) => {
    const now = new Date();
    const todayStr = now.toISOString().slice(0, 10);
    if (selectedDate < todayStr) return true; // ngày quá khứ
    if (selectedDate > todayStr) return false; // ngày tương lai
    // Ngày hôm nay: so sánh giờ
    const slotStart = new Date(`${selectedDate}T${slot.startTime}:00`);
    return now > slotStart;
  };

  // Lấy slot trống
  useEffect(() => {
    const fetchSlots = async () => {
      if (!consultant?._id) return;
      setLoadingSlots(true);
      try {
        const dateStr = selectedDate.toISOString().slice(0, 10);
        // Truyền consultationType để filter slot phù hợp
        console.log('[BookingPageScreen] Fetching slots for:', {
          consultantId: consultant._id,
          date: dateStr,
          consultationType
        });
        const res = await getConsultantAvailability(consultant._id, dateStr, consultationType);
        console.log('[BookingPageScreen] Slots response:', res.data?.slots?.length || 0, 'slots');
        setSlots(res.data?.slots || []); // <-- CHỈ LẤY MẢNG
      } catch (err) {
        console.log('[BookingPageScreen] Error fetching slots:', err);
        setSlots([]);
      } finally {
        setLoadingSlots(false);
      }
    };
    fetchSlots();
  }, [consultant, selectedDate, consultationType]); // Thêm consultationType vào dependency

  // Bỏ useEffect kiểm tra consultationType === 'home' và !homeAddress

  // Xử lý khi user back từ BookingPageScreen
  useEffect(() => {
    let isHandlingBack = false; // Flag để tránh infinite loop

    const handleBackPress = async () => {
      if (isHandlingBack) {
        console.log('[BookingPageScreen] Already handling back, skipping');
        return;
      }
      
      isHandlingBack = true;
      console.log('[BookingPageScreen] Starting handleBackPress');
      
      try {
        const pendingAppointment = await AsyncStorage.getItem('pendingAppointment');
        const appointmentData = JSON.parse(pendingAppointment);
        
        Alert.alert(
          'Hủy lịch hẹn',
          'Bạn có muốn hủy lịch hẹn này không?',
          [
            {
              text: 'Không',
              style: 'cancel',
              onPress: () => {
                console.log('[BookingPageScreen] User cancelled back action');
                isHandlingBack = false;
                if (navigation.canGoBack()) {
                  navigation.goBack();
                } else {
                  navigation.navigate('Home');
                }
              }
            },
            {
              text: 'Có',
              style: 'destructive',
              onPress: async () => {
                try {
                  console.log('[BookingPageScreen] Starting appointment cancellation');
                  console.log('[BookingPageScreen] Appointment data:', appointmentData);
                  
                  if (appointmentData.appointmentIds && appointmentData.appointmentIds.length > 0) {
                    // Hủy nhiều appointment
                    console.log('[BookingPageScreen] Cancelling multiple appointments:', appointmentData.appointmentIds);
                    for (const aptId of appointmentData.appointmentIds) {
                      console.log('[BookingPageScreen] Cancelling appointment:', aptId);
                      const cancelResult = await cancelAppointment(aptId, 'User cancelled during booking');
                      console.log('[BookingPageScreen] Cancel result for', aptId, ':', cancelResult);
                    }
                  } else {
                    // Hủy 1 appointment
                    console.log('[BookingPageScreen] Cancelling single appointment:', appointmentData.appointmentId);
                    const cancelResult = await cancelAppointment(appointmentData.appointmentId, 'User cancelled during booking');
                    console.log('[BookingPageScreen] Cancel result:', cancelResult);
                  }
                  
                  console.log('[BookingPageScreen] Removing AsyncStorage items');
                  await AsyncStorage.removeItem('pendingAppointment');
                  await AsyncStorage.removeItem('pendingPayment');
                  
                  console.log('[BookingPageScreen] Showing success alert');
                  Alert.alert('Thành công', 'Đã hủy lịch hẹn', [
                    {
                      text: 'OK',
                      onPress: () => {
                        console.log('[BookingPageScreen] Success alert OK pressed');
                        isHandlingBack = false;
                        try {
                          const canGoBack = navigation.canGoBack();
                          console.log('[BookingPageScreen] Can go back after success:', canGoBack);
                          if (canGoBack) {
                            console.log('[BookingPageScreen] Navigating back after success');
                            navigation.goBack();
                          } else {
                            console.log('[BookingPageScreen] Cannot go back after success, navigating to Home');
                            navigation.navigate('Home');
                          }
                        } catch (error) {
                          console.log('[BookingPageScreen] Error in success navigation:', error);
                          navigation.navigate('Home');
                        }
                      }
                    }
                  ]);
                } catch (err) {
                  console.log('[BookingPageScreen] Error cancelling appointment:', err);
                  Alert.alert('Lỗi', 'Không thể hủy lịch hẹn: ' + err.message, [
                    {
                      text: 'OK',
                      onPress: () => {
                        console.log('[BookingPageScreen] Error alert OK pressed');
                        isHandlingBack = false;
                        try {
                          const canGoBack = navigation.canGoBack();
                          console.log('[BookingPageScreen] Can go back after error:', canGoBack);
                          if (canGoBack) {
                            console.log('[BookingPageScreen] Navigating back after error');
                            navigation.goBack();
                          } else {
                            console.log('[BookingPageScreen] Cannot go back after error, navigating to Home');
                            navigation.navigate('Home');
                          }
                        } catch (error) {
                          console.log('[BookingPageScreen] Error in error navigation:', error);
                          navigation.navigate('Home');
                        }
                      }
                    }
                  ]);
                }
              }
            }
          ]
        );
      } catch (err) {
        console.log('[BookingPageScreen] Error in handleBackPress:', err);
        isHandlingBack = false;
        if (navigation.canGoBack()) {
          navigation.goBack();
        } else {
          navigation.navigate('Home');
        }
      }
    };

    // Thêm listener cho back button
    const unsubscribe = navigation.addListener('beforeRemove', async (e) => {
      console.log('[BookingPageScreen] beforeRemove triggered');
      
      // Kiểm tra xem có pending appointment không trước khi prevent default
      try {
        const pendingAppointment = await AsyncStorage.getItem('pendingAppointment');
        if (pendingAppointment) {
          console.log('[BookingPageScreen] Found pending appointment, preventing default');
          e.preventDefault();
          handleBackPress();
        } else {
          console.log('[BookingPageScreen] No pending appointment, allowing default back');
          // Không prevent default, cho phép back bình thường
        }
      } catch (error) {
        console.log('[BookingPageScreen] Error checking pending appointment:', error);
        // Nếu có lỗi, cho phép back bình thường
      }
    });

    return unsubscribe;
  }, [navigation]);

  // Hàm chọn/bỏ chọn slot
  const handleSlotToggle = (slot) => {
    const isSelected = selectedSlots.some(s => s._id === slot._id);
    if (isSelected) {
      // Bỏ chọn slot
      setSelectedSlots(selectedSlots.filter(s => s._id !== slot._id));
    } else {
      // Chọn slot với thông tin ngày
      const slotWithDate = {
        ...slot,
        selectedDate: selectedDate.toISOString().slice(0, 10)
      };
      setSelectedSlots([...selectedSlots, slotWithDate]);
    }
  };

  const handleBook = async () => {
    if (selectedSlots.length === 0) {
      Alert.alert('Vui lòng chọn ít nhất 1 khung giờ!');
      return;
    }
    if (isAnonymous && !anonymousNickname.trim()) {
      Alert.alert('Vui lòng nhập nickname khi chọn ẩn danh!');
      return;
    }
    // Removed home address check as per the edit hint
    
    // Chuẩn bị dữ liệu đặt lịch - hỗ trợ nhiều slot
    const appointmentData = {
      consultantId: consultant._id,
      scheduledTime: selectedSlots.map(slot => 
        new Date(`${slot.selectedDate}T${slot.startTime}:00`).toISOString()
      ), // Array of times thay vì single appointmentTime
      clientNotes,
      consultationType,
      paymentMethod,
      isAnonymous,
      anonymousNickname: isAnonymous ? anonymousNickname : undefined,
      location: consultationType === 'home' ? homeAddress?.fullAddress : undefined,
    };
    
    try {
      // 1. Đặt lịch
      const bookRes = await bookAppointment(appointmentData);
      
      // Xử lý response cho cả single và multiple appointments
      let appointmentId, totalAmount, appointmentIds, appointmentCount;
      
      if (bookRes.data?.appointments) {
        // Nhiều appointment
        appointmentIds = bookRes.data.appointments.map(apt => apt._id);
        appointmentId = bookRes.data.appointments[0]._id;
        totalAmount = bookRes.data.totalAmount;
        appointmentCount = bookRes.data.appointments.length;
      } else {
        // 1 appointment
        appointmentId = bookRes.data?.appointment?._id || bookRes.data?._id;
        totalAmount = bookRes.data?.appointment?.sessionPrice?.amount || bookRes.data?.sessionPrice?.amount;
        appointmentCount = 1;
        appointmentIds = undefined;
      }
      
      if (!appointmentId) throw new Error('Không thể đặt lịch');
      
      // 2. Tạo payment - CẢ PAYPAL VÀ CASH ĐỀU CẦN GỌI
      const payRes = await createAppointmentPayment(appointmentId, totalAmount, appointmentIds, paymentMethod);
      console.log('[BookingPageScreen] Payment response:', payRes);
      
      // Lưu appointmentId để có thể hủy nếu user back
      await AsyncStorage.setItem('pendingAppointment', JSON.stringify({
        appointmentId,
        appointmentIds,
        consultantId: consultant._id,
        scheduledTime: selectedSlots.map(slot => 
          new Date(`${slot.selectedDate}T${slot.startTime}:00`).toISOString()
        )
      }));
      
      if (paymentMethod === 'paypal') {
        const approveUrl = payRes.approveUrl;
        const orderId = payRes.orderId;
        const paymentId = payRes.paymentId;
        
        if (approveUrl) {
          // Lưu thông tin payment vào AsyncStorage như course
          await AsyncStorage.setItem('pendingPayment', JSON.stringify({
            orderId: orderId,
            paymentId: paymentId,
            appointmentId: appointmentId,
            appointmentIds: appointmentIds
          }));
          console.log('[BookingPageScreen] Lưu pendingPayment:', { orderId, paymentId, appointmentId, appointmentIds });
          
          navigation.navigate('PayPalWebView', { approveUrl, appointmentId });
        } else {
          Alert.alert('Không lấy được link thanh toán PayPal!');
        }
      } else {
        // Tiền mặt: lưu thông tin payment và chuyển sang trang thành công
        await AsyncStorage.setItem('pendingPayment', JSON.stringify({
          appointmentId: appointmentId,
          paymentId: payRes.paymentId || payRes.data?.paymentId,
          paymentMethod: 'cash',
          amount: totalAmount,
          appointmentIds: appointmentIds
        }));
        
        navigation.navigate('PaymentSuccess', { 
          appointmentId,
          paymentId: payRes.paymentId || payRes.data?.paymentId,
          isCashPayment: true
        });
      }
    } catch (err) {
      Alert.alert('Lỗi', err.message || 'Không thể đặt lịch');
    }
  };

  const paymentOptions = PAYMENT_OPTIONS[consultationType] || PAYMENT_OPTIONS['in-person'];

  console.log('[BookingPageScreen] slots to render:', slots);
  console.log('[BookingPageScreen] available slots:', Array.isArray(slots) ? slots.filter(slot => slot.status === 'available' && slot.isBookable) : []);
  console.log('[BookingPageScreen] booked slots:', Array.isArray(slots) ? slots.filter(slot => slot.status === 'booked') : []);
  console.log('[BookingPageScreen] not-working slots:', Array.isArray(slots) ? slots.filter(slot => slot.status === 'not-working') : []);
  console.log('[BookingPageScreen] selected slots:', selectedSlots);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f8f9fa' }}>
      <HeaderBack 
        title="Đặt lịch tư vấn" 
        onBack={() => {
          console.log('[BookingPageScreen] HeaderBack button pressed');
          console.log('[BookingPageScreen] Navigation state before alert:', navigation.getState());
          Alert.alert(
            'Hủy đặt lịch',
            'Bạn có muốn hủy đặt lịch này không?',
            [
              { 
                text: 'Không', 
                style: 'cancel',
                onPress: () => {
                  console.log('[BookingPageScreen] User cancelled in HeaderBack');
                }
              },
              { 
                text: 'Có', 
                style: 'destructive',
                onPress: () => {
                  console.log('[BookingPageScreen] User confirmed cancel in HeaderBack');
                  console.log('[BookingPageScreen] Can go back:', navigation.canGoBack());
                  console.log('[BookingPageScreen] Navigation state after confirmation:', navigation.getState());
                  try {
                    if (navigation.canGoBack()) {
                      console.log('[BookingPageScreen] Navigating back from HeaderBack');
                      navigation.goBack();
                    } else {
                      console.log('[BookingPageScreen] Cannot go back from HeaderBack, navigating to Home');
                      navigation.navigate('Home');
                    }
                  } catch (error) {
                    console.log('[BookingPageScreen] Error in HeaderBack navigation:', error);
                    navigation.navigate('Home');
                  }
                }
              }
            ]
          );
        }}
      />
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Đặt lịch tư vấn</Text>
        <Text style={styles.label}>Chuyên gia: {consultant?.userId?.name || consultant?.name}</Text>
        <Text style={styles.label}>Hình thức: {consultationType === 'home' ? 'Tư vấn tại nhà' : consultationType === 'in-person' ? 'Tư vấn trực tiếp tại trung tâm' : 'Tư vấn online'}</Text>
        {(() => {
          if (consultationType === 'home' && homeAddress) {
            console.log('[BookingPageScreen][RENDER] Hiển thị địa chỉ tại nhà:', homeAddress.fullAddress);
          }
          return null;
        })()}
        {consultationType === 'home' && homeAddress && (
          <View style={{ marginBottom: 16, backgroundColor: '#e8f4fd', padding: 12, borderRadius: 8 }}>
            <Text style={{ fontWeight: 'bold', color: '#007AFF', marginBottom: 4 }}>Địa chỉ tư vấn tại nhà:</Text>
            <Text>{homeAddress.fullAddress}</Text>
          </View>
        )}
        {consultationType === 'in-person' && (
          <View style={styles.addressBox}>
            <Text style={styles.label}>Địa chỉ trung tâm/cơ quan:</Text>
            <Text style={{ color: '#1976d2' }}>123 abc, Hồ Chí Minh, Việt Nam</Text>
          </View>
        )}
        
        {/* Chọn ngày */}
        <TouchableOpacity onPress={() => setShowDatePicker(true)} style={styles.datePickerButton}>
          <Text style={styles.label}>Chọn ngày: {selectedDate.toLocaleDateString()}</Text>
        </TouchableOpacity>
        {showDatePicker && (
          <DateTimePicker
            value={selectedDate}
            mode="date"
            display="default"
            onChange={(event, date) => {
              setShowDatePicker(false);
              if (date) {
                setSelectedDate(date);
                setSelectedSlots([]); // Reset slots khi đổi ngày
              }
            }}
          />
        )}
        
        {/* Chọn slot */}
        <Text style={styles.label}>Chọn khung giờ:</Text>
        
        {/* Chú thích màu sắc */}
        <View style={styles.legendContainer}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#e8f5e8', borderColor: '#4CAF50' }]} />
            <Text style={styles.legendText}>Có thể đặt</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#f44336', borderColor: '#f44336' }]} />
            <Text style={styles.legendText}>Đã đặt</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#f5f5f5', borderColor: '#ccc' }]} />
            <Text style={styles.legendText}>Không làm việc</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#f44336', borderColor: '#f44336' }]} />
            <Text style={styles.legendText}>Đã qua</Text>
          </View>
        </View>
        {loadingSlots ? <Text>Đang tải...</Text> : (
          <View style={styles.slotList}>
            {Array.isArray(slots) && slots.length > 0 ? (
              slots.map((slot) => {
                const isSelected = selectedSlots.some(s => s._id === slot._id);
                const isAvailable = slot.status === 'available' && slot.isBookable;
                const isBooked = slot.status === 'booked';
                const isNotWorking = slot.status === 'not-working';
                const isPast = isSlotPast(slot, selectedDate.toISOString().slice(0, 10));
                
                // Xác định style dựa trên trạng thái
                let slotStyle = [styles.slot];
                let textColor = '#333';
                let statusText = '';
                
                if (isPast) {
                  slotStyle.push(styles.pastSlot);
                  textColor = '#fff';
                  statusText = 'Đã qua';
                } else if (isSelected) {
                  slotStyle.push(styles.selectedSlot);
                  textColor = '#fff';
                  statusText = 'Đã chọn';
                } else if (isBooked) {
                  slotStyle.push(styles.bookedSlot);
                  textColor = '#fff';
                  statusText = 'Đã đặt';
                } else if (isNotWorking) {
                  slotStyle.push(styles.notWorkingSlot);
                  textColor = '#666';
                  statusText = 'Không làm việc';
                } else if (isAvailable) {
                  slotStyle.push(styles.availableSlot);
                  textColor = '#333';
                  statusText = 'Có thể đặt';
                } else {
                  slotStyle.push(styles.disabledSlot);
                  textColor = '#999';
                  statusText = 'Không khả dụng';
                }
                
                return (
                  <TouchableOpacity
                    key={slot._id}
                    style={slotStyle}
                    onPress={() => {
                      if (isAvailable && !isPast) {
                        handleSlotToggle(slot);
                      }
                    }}
                    disabled={!isAvailable || isPast}
                  >
                    <Text style={{ color: textColor, fontWeight: 'bold' }}>
                      {slot.startTime} - {slot.endTime}
                    </Text>
                    <Text style={{ color: textColor, fontSize: 12, marginTop: 2 }}>
                      {statusText}
                    </Text>
                  </TouchableOpacity>
                );
              })
            ) : (
              <Text>Không có khung giờ nào</Text>
            )}
          </View>
        )}
        
        {/* Hiển thị slots đã chọn */}
        {selectedSlots.length > 0 && (
          <View style={styles.selectedSlotsContainer}>
            <Text style={styles.label}>Khung giờ đã chọn ({selectedSlots.length}):</Text>
            {selectedSlots.map((slot, index) => (
              <View key={`${slot._id}-${index}`} style={styles.selectedSlotItem}>
                <Text style={styles.selectedSlotText}>
                  {slot.startTime} - {slot.endTime} ({slot.selectedDate})
                </Text>
                <TouchableOpacity
                  onPress={() => handleSlotToggle(slot)}
                  style={styles.removeSlotButton}
                >
                  <Text style={styles.removeSlotText}>✕</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}
        
        {/* Ghi chú */}
        <Text style={styles.label}>Ghi chú (tùy chọn):</Text>
        <TextInput
          style={styles.notesInput}
          placeholder="Mô tả vấn đề hoặc yêu cầu đặc biệt..."
          value={clientNotes}
          onChangeText={setClientNotes}
          multiline
          numberOfLines={3}
        />
        
        {/* Ẩn danh */}
        <View style={styles.row}>
          <Text style={styles.label}>Ẩn danh:</Text>
          <TouchableOpacity onPress={() => setIsAnonymous(!isAnonymous)} style={[styles.checkbox, isAnonymous && styles.checkedBox]}>
            {isAnonymous && <Text style={{ color: '#fff' }}>✓</Text>}
          </TouchableOpacity>
          {isAnonymous && (
            <TextInput
              style={styles.input}
              placeholder="Nhập nickname"
              value={anonymousNickname}
              onChangeText={setAnonymousNickname}
            />
          )}
        </View>
        
        {/* Chọn phương thức thanh toán */}
        <Text style={styles.label}>Phương thức thanh toán:</Text>
        <View style={styles.paymentOptions}>
          {paymentOptions.map((opt) => (
            <TouchableOpacity
              key={opt.value}
              style={[styles.paymentOption, paymentMethod === opt.value && styles.selectedPaymentOption]}
              onPress={() => setPaymentMethod(opt.value)}
            >
              <Text style={{ color: paymentMethod === opt.value ? '#fff' : '#333' }}>{opt.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
        
        <TouchableOpacity style={styles.bookButton} onPress={handleBook}>
          <Text style={styles.bookButtonText}>
            Đặt lịch ({selectedSlots.length} ca)
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 20, backgroundColor: '#f8f9fa' },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 18 },
  label: { fontSize: 16, marginBottom: 6 },
  addressBox: { backgroundColor: '#fff', padding: 12, borderRadius: 8, marginBottom: 12 },
  slotList: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 12 },
  slot: { backgroundColor: '#fff', padding: 10, borderRadius: 8, margin: 4, borderWidth: 1, borderColor: '#ddd', minWidth: 80, alignItems: 'center' },
  selectedSlot: { backgroundColor: '#4655b9', borderColor: '#4655b9' },
  availableSlot: { backgroundColor: '#e8f5e8', borderColor: '#4CAF50' },
  bookedSlot: { backgroundColor: '#f44336', borderColor: '#f44336' },
  notWorkingSlot: { backgroundColor: '#f5f5f5', borderColor: '#ccc' },
  disabledSlot: { backgroundColor: '#f5f5f5', borderColor: '#ccc', opacity: 0.6 },
  pastSlot: { backgroundColor: '#f44336', borderColor: '#f44336', opacity: 0.7 },
  legendContainer: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 12, paddingHorizontal: 10 },
  legendItem: { flexDirection: 'row', alignItems: 'center', marginRight: 10 },
  legendDot: { width: 12, height: 12, borderRadius: 6, borderWidth: 1, marginRight: 4 },
  legendText: { fontSize: 12, color: '#666' },
  selectedSlotsContainer: { marginBottom: 12 },
  selectedSlotItem: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center',
    backgroundColor: '#e3f2fd', 
    padding: 8, 
    borderRadius: 6, 
    marginBottom: 4 
  },
  selectedSlotText: { color: '#1976d2', fontSize: 14 },
  removeSlotButton: { 
    backgroundColor: '#f44336', 
    borderRadius: 12, 
    width: 24, 
    height: 24, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  removeSlotText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  notesInput: { 
    backgroundColor: '#fff', 
    borderWidth: 1, 
    borderColor: '#ddd', 
    borderRadius: 8, 
    padding: 8, 
    marginBottom: 12,
    minHeight: 60,
    textAlignVertical: 'top'
  },
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  checkbox: { width: 24, height: 24, borderWidth: 1, borderColor: '#4655b9', borderRadius: 4, marginLeft: 8, justifyContent: 'center', alignItems: 'center' },
  checkedBox: { backgroundColor: '#4655b9' },
  input: { flex: 1, backgroundColor: '#fff', borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 8, marginLeft: 8 },
  paymentOptions: { flexDirection: 'row', marginBottom: 18 },
  paymentOption: { backgroundColor: '#fff', padding: 12, borderRadius: 8, marginRight: 12, borderWidth: 1, borderColor: '#ddd' },
  selectedPaymentOption: { backgroundColor: '#4655b9', borderColor: '#4655b9' },
  bookButton: { backgroundColor: '#4655b9', padding: 16, borderRadius: 10, alignItems: 'center', marginTop: 18 },
  bookButtonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  datePickerButton: { backgroundColor: '#fff', padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#ddd', marginBottom: 12 },
});

export default BookingPageScreen; 