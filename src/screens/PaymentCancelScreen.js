import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { cancelPayment, cancelAppointment } from '../services/consultantService';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CommonActions } from '@react-navigation/native';

const PaymentCancelScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  // Hàm hủy appointment khi user cancel payment
  const handleCancelAppointment = async () => {
    try {
      const pendingAppointment = await AsyncStorage.getItem('pendingAppointment');
      if (pendingAppointment) {
        const appointmentData = JSON.parse(pendingAppointment);
        
        if (appointmentData.appointmentIds && appointmentData.appointmentIds.length > 0) {
          // Hủy nhiều appointment
          for (const aptId of appointmentData.appointmentIds) {
            await cancelAppointment(aptId, 'User cancelled payment');
          }
        } else if (appointmentData.appointmentId) {
          // Hủy 1 appointment
          await cancelAppointment(appointmentData.appointmentId, 'User cancelled payment');
        }
        
        // Xóa pendingAppointment và pendingPayment
        await AsyncStorage.removeItem('pendingAppointment');
        await AsyncStorage.removeItem('pendingPayment');
        
        console.log('[PaymentCancelScreen] Đã hủy appointment khi user cancel payment');
      }
    } catch (error) {
      console.error('[PaymentCancelScreen] Lỗi khi hủy appointment:', error);
    }
  };

  useEffect(() => {
    // Lấy orderId, paymentId từ params hoặc deep link
    const { orderId, paymentId } = route.params || {};
    console.log('[PaymentCancelScreen] Route params:', route.params);
    console.log('[PaymentCancelScreen] orderId:', orderId, 'paymentId:', paymentId);
    
    if (!orderId || !paymentId) {
      console.log('[PaymentCancelScreen] Missing orderId or paymentId');
      setError('Không tìm thấy thông tin thanh toán');
      setLoading(false);
      return;
    }
    const doCancel = async () => {
      try {
        const res = await cancelPayment(orderId, paymentId);
        if (res.success) {
          setResult(res.data);
        } else {
          setError(res.message || 'Hủy thanh toán thất bại');
        }
        // Hủy appointment khi cancel payment (dù thành công hay thất bại)
        await handleCancelAppointment();
      } catch (err) {
        setError(err.message || 'Lỗi khi hủy thanh toán');
        // Hủy appointment khi có lỗi
        await handleCancelAppointment();
      } finally {
        setLoading(false);
      }
    };
    doCancel();
  }, [route.params]);

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#f44336" style={{ marginBottom: 20 }} />
        <Text style={styles.title}>Đang hủy thanh toán...</Text>
      </View>
    );
  }
  if (error) {
    return (
      <View style={styles.container}>
        <Ionicons name="close-circle" size={80} color="#f44336" style={{ marginBottom: 20 }} />
        <Text style={styles.title}>Hủy thanh toán thất bại</Text>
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
    );
  }
  return (
    <View style={styles.container}>
      <Ionicons name="close-circle" size={80} color="#f44336" style={{ marginBottom: 20 }} />
      <Text style={styles.title}>Thanh toán bị hủy</Text>
      <Text style={styles.message}>Bạn đã hủy quá trình thanh toán. Nếu cần hỗ trợ, vui lòng liên hệ bộ phận hỗ trợ.</Text>
      <TouchableOpacity
        style={styles.button}
        onPress={() => {
          navigation.navigate('MainTabs', { screen: 'Home' });
        }}
      >
        <Text style={styles.buttonText}>Về trang chủ</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff', padding: 24 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#f44336', marginBottom: 10 },
  message: { fontSize: 16, color: '#333', textAlign: 'center', marginBottom: 30 },
  button: { backgroundColor: '#4655b9', paddingVertical: 12, paddingHorizontal: 32, borderRadius: 8 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});

export default PaymentCancelScreen; 