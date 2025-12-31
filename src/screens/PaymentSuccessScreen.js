import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Alert, BackHandler, SafeAreaView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, CommonActions } from '@react-navigation/native';
import paymentService from '../services/paymentService';
import { cancelAppointment } from '../services/consultantService';
import AsyncStorage from '@react-native-async-storage/async-storage';
import HeaderBack from '../components/HeaderBack';

const PaymentSuccessScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const [paymentData, setPaymentData] = useState(null);
  const [isCashPayment, setIsCashPayment] = useState(false);

  // Ngăn chặn hardware back button
  useEffect(() => {
    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      // Reset về Home khi nhấn back - dùng navigate thay vì reset
      navigation.navigate('MainTabs', { screen: 'Home' });
      return true; // Ngăn chặn back mặc định
    });

    return () => backHandler.remove();
  }, [navigation]);

  useEffect(() => {
    const getPaymentInfoAndCapture = async () => {
      let orderId, paymentId, localPaymentData;
      
      // Kiểm tra xem có phải thanh toán tiền mặt không
      if (route.params && route.params.isCashPayment && route.params.appointmentId) {
        // Thanh toán tiền mặt - có appointmentId và paymentId
        setIsCashPayment(true);
        setResult({ 
          appointmentId: route.params.appointmentId,
          paymentId: route.params.paymentId,
          paymentMethod: 'cash'
        });
        // Xóa pending appointment cho cash payment
        await AsyncStorage.removeItem('pendingAppointment');
        setLoading(false);
        setTimeout(() => {
          navigation.navigate('MainTabs', { screen: 'Home' });
        }, 5000);
        return;
      }
      
      // Thanh toán PayPal - cần orderId và paymentId
      if (route.params && route.params.orderId && route.params.paymentId && route.params.paymentId !== 'undefined') {
        orderId = route.params.orderId;
        paymentId = route.params.paymentId;
      } else {
        // Lấy từ AsyncStorage (pendingPayment)
        const pendingPaymentData = await AsyncStorage.getItem('pendingPayment');
        if (pendingPaymentData) {
          try {
            localPaymentData = JSON.parse(pendingPaymentData);
            orderId = localPaymentData.orderId;
            paymentId = localPaymentData.paymentId;
            setPaymentData(localPaymentData);
          } catch (e) {}
        }
      }
      
      if (!orderId || !paymentId || paymentId === 'undefined') {
        setError('Không tìm thấy thông tin thanh toán hợp lệ');
        setLoading(false);
        return;
      }
      
      try {
        const res = await paymentService.capturePayment(orderId, paymentId);
        if (res.success) {
          setResult(res.data);
          await AsyncStorage.removeItem('pendingPayment');
          await AsyncStorage.removeItem('pendingAppointment'); // Xóa pending appointment
          setTimeout(() => {
            navigation.navigate('MainTabs', { screen: 'Home' });
          }, 5000);
        } else {
          setError(res.message || 'Xác nhận thanh toán thất bại');
          // Nếu thanh toán thất bại, hủy appointment
          await handleCancelAppointmentOnFailure();
        }
      } catch (err) {
        setError(err.message || 'Lỗi khi xác nhận thanh toán');
        // Nếu có lỗi, hủy appointment
        await handleCancelAppointmentOnFailure();
      } finally {
        setLoading(false);
      }
    };
    getPaymentInfoAndCapture();
  }, [route.params, navigation]);

  // Hàm hủy appointment khi thanh toán thất bại
  const handleCancelAppointmentOnFailure = async () => {
    try {
      const pendingAppointment = await AsyncStorage.getItem('pendingAppointment');
      if (pendingAppointment) {
        const appointmentData = JSON.parse(pendingAppointment);
        
        if (appointmentData.appointmentIds && appointmentData.appointmentIds.length > 0) {
          // Hủy nhiều appointment
          for (const aptId of appointmentData.appointmentIds) {
            await cancelAppointment(aptId, 'Payment failed');
          }
        } else if (appointmentData.appointmentId) {
          // Hủy 1 appointment
          await cancelAppointment(appointmentData.appointmentId, 'Payment failed');
        }
        
        // Xóa pendingAppointment và pendingPayment
        await AsyncStorage.removeItem('pendingAppointment');
        await AsyncStorage.removeItem('pendingPayment');
        
        console.log('[PaymentSuccessScreen] Đã hủy appointment khi thanh toán thất bại');
      }
    } catch (error) {
      console.error('[PaymentSuccessScreen] Lỗi khi hủy appointment:', error);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <HeaderBack title="Thanh toán thành công" onBack={() => navigation.navigate('MainTabs', { screen: 'Home' })} />
        <View style={styles.content}>
          <ActivityIndicator size="large" color="#4CAF50" style={{ marginBottom: 20 }} />
          <Text style={styles.title}>Đang xác nhận thanh toán...</Text>
        </View>
      </SafeAreaView>
    );
  }
  
  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <HeaderBack title="Thanh toán thất bại" onBack={() => navigation.navigate('MainTabs', { screen: 'Home' })} />
        <View style={styles.content}>
          <Ionicons name="close-circle" size={80} color="#f44336" style={{ marginBottom: 20 }} />
          <Text style={styles.title}>Thanh toán thất bại</Text>
          <Text style={styles.message}>{error}</Text>
          <TouchableOpacity
            style={styles.button}
            onPress={() => {
              navigation.navigate('MainTabs', { screen: 'Home' });
            }}
          >
            <Text style={styles.buttonText}>Về trang chủ</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }
  
  // Thanh toán tiền mặt
  if (isCashPayment) {
    return (
      <SafeAreaView style={styles.container}>
        <HeaderBack title="Đặt lịch thành công" onBack={() => navigation.navigate('MainTabs', { screen: 'Home' })} />
        <View style={styles.content}>
          <Ionicons name="checkmark-circle" size={80} color="#4CAF50" style={{ marginBottom: 20 }} />
          <Text style={styles.title}>Đặt lịch thành công!</Text>
          <Text style={styles.message}>Vui lòng thanh toán tiền mặt khi đến trung tâm hoặc gặp chuyên viên tư vấn.</Text>
          {result && (
            <View style={styles.paymentDetails}>
              <Text style={styles.detailTitle}>Thông tin lịch hẹn</Text>
              <Text style={styles.detailItem}>Mã lịch hẹn: <Text style={styles.detailValue}>{result.appointmentId}</Text></Text>
              {result.paymentId && (
                <Text style={styles.detailItem}>Mã thanh toán: <Text style={styles.detailValue}>{result.paymentId}</Text></Text>
              )}
              <Text style={styles.detailItem}>Phương thức: <Text style={styles.detailValue}>Tiền mặt</Text></Text>
              <Text style={styles.detailItem}>Trạng thái: <Text style={styles.detailValue}>Chờ thanh toán</Text></Text>
            </View>
          )}
          <Text style={{ color: '#888', marginTop: 10 }}>Tự động chuyển về trang chủ sau 5 giây...</Text>
          <TouchableOpacity
            style={styles.button}
            onPress={() => {
              navigation.navigate('MainTabs', { screen: 'Home' });
            }}
          >
            <Text style={styles.buttonText}>Về trang chủ</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }
  
  // Thanh toán PayPal
  return (
    <SafeAreaView style={styles.container}>
      <HeaderBack title="Thanh toán thành công" onBack={() => navigation.navigate('MainTabs', { screen: 'Home' })} />
      <View style={styles.content}>
        <Ionicons name="checkmark-circle" size={80} color="#4CAF50" style={{ marginBottom: 20 }} />
        <Text style={styles.title}>Thanh toán thành công!</Text>
        {result && result.payment && (
          <View style={styles.paymentDetails}>
            <Text style={styles.detailTitle}>Chi tiết thanh toán</Text>
            <Text style={styles.detailItem}>Số tiền: <Text style={styles.detailValue}>{result.payment.amount?.toLocaleString('vi-VN')} VND</Text></Text>
            <Text style={styles.detailItem}>Mã giao dịch: <Text style={styles.detailValue}>{result.payment.gatewayResponse?.transactionId}</Text></Text>
            <Text style={styles.detailItem}>Thời gian: <Text style={styles.detailValue}>{result.payment.paidAt ? new Date(result.payment.paidAt).toLocaleString('vi-VN') : ''}</Text></Text>
          </View>
        )}
        <Text style={{ color: '#888', marginTop: 10 }}>Tự động chuyển về trang chủ sau 3 giây...</Text>
        <TouchableOpacity
          style={styles.button}
          onPress={() => {
            navigation.navigate('MainTabs', { screen: 'Home' });
          }}
        >
          <Text style={styles.buttonText}>Về trang chủ</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#fff'
  },
  content: {
    flex: 1,
    justifyContent: 'center', 
    alignItems: 'center', 
    padding: 24 
  },
  title: { fontSize: 24, fontWeight: 'bold', color: '#4CAF50', marginBottom: 10 },
  message: { fontSize: 16, color: '#333', textAlign: 'center', marginBottom: 30 },
  button: { backgroundColor: '#4655b9', paddingVertical: 12, paddingHorizontal: 32, borderRadius: 8 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  paymentDetails: { marginVertical: 20, alignItems: 'flex-start', width: '100%' },
  detailTitle: { fontWeight: 'bold', fontSize: 18, marginBottom: 8, color: '#333' },
  detailItem: { fontSize: 15, marginBottom: 2, color: '#222' },
  detailValue: { fontWeight: 'bold', color: '#4655b9' },
});

export default PaymentSuccessScreen; 