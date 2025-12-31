import React, { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet, Alert, Platform, SafeAreaView } from 'react-native';
import { WebView } from 'react-native-webview';
import { useNavigation, useRoute } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { cancelAppointment } from '../services/consultantService';
import HeaderBack from '../components/HeaderBack';

const PayPalWebViewScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { approveUrl } = route.params || {};

  // Hàm hủy appointment khi user back
  const handleCancelAppointment = async () => {
    try {
      const pendingAppointment = await AsyncStorage.getItem('pendingAppointment');
      if (pendingAppointment) {
        const appointmentData = JSON.parse(pendingAppointment);
        
        if (appointmentData.appointmentIds && appointmentData.appointmentIds.length > 0) {
          // Hủy nhiều appointment
          for (const aptId of appointmentData.appointmentIds) {
            await cancelAppointment(aptId, 'User cancelled during PayPal payment');
          }
        } else if (appointmentData.appointmentId) {
          // Hủy 1 appointment
          await cancelAppointment(appointmentData.appointmentId, 'User cancelled during PayPal payment');
        }
        
        // Xóa pendingAppointment và pendingPayment
        await AsyncStorage.removeItem('pendingAppointment');
        await AsyncStorage.removeItem('pendingPayment');
        
        console.log('[PayPalWebView] Đã hủy appointment khi user back');
      }
    } catch (error) {
      console.error('[PayPalWebView] Lỗi khi hủy appointment:', error);
    }
  };

  // Hàm parse query params từ URL
  const getParamsFromUrl = (url) => {
    try {
      const params = {};
      const queryString = url.split('?')[1];
      if (!queryString) return params;
      queryString.split('&').forEach(pair => {
        const [key, value] = pair.split('=');
        params[key] = decodeURIComponent(value || '');
      });
      return params;
    } catch (e) { return {}; }
  };

  const handleShouldStartLoadWithRequest = (request) => {
    if (!request.url) return true;
    console.log('[PayPalWebView] URL requested:', request.url);
    
    if (request.url.startsWith('wdpapp://payment/success')) {
      const params = getParamsFromUrl(request.url);
      console.log('[PayPalWebView] Payment success, params:', params);
      navigation.replace('PaymentSuccess', params);
      return false;
    }
    if (request.url.startsWith('wdpapp://payment/cancel')) {
      const params = getParamsFromUrl(request.url);
      console.log('[PayPalWebView] Payment cancelled, params:', params);
      navigation.replace('PaymentCancel', params);
      return false;
    }
    // Chặn mọi deep link khác không phải http/https
    if (!request.url.startsWith('http') && !request.url.startsWith('https')) {
      return false;
    }
    return true;
  };

  const handleNavStateChange = (navState) => {
    if (!navState.url) return;
    if (navState.url.startsWith('wdpapp://payment/success')) {
      const params = getParamsFromUrl(navState.url);
      navigation.replace('PaymentSuccess', params);
    }
    if (navState.url.startsWith('wdpapp://payment/cancel')) {
      const params = getParamsFromUrl(navState.url);
      navigation.replace('PaymentCancel', params);
    }
  };

  // Không cần beforeRemove listener nữa - chỉ xử lý khi user thực sự back

  if (!approveUrl) {
    return (
      <SafeAreaView style={styles.container}>
        <HeaderBack title="Thanh toán PayPal" onBack={() => navigation.goBack()} />
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#4655b9" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <HeaderBack title="Thanh toán PayPal" onBack={() => navigation.goBack()} />
      <WebView
        source={{ uri: approveUrl }}
        originWhitelist={['*']}
        onShouldStartLoadWithRequest={handleShouldStartLoadWithRequest}
        onNavigationStateChange={handleNavStateChange}
        startInLoadingState
        renderLoading={() => <View style={styles.center}><ActivityIndicator size="large" color="#4655b9" /></View>}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' },
});

export default PayPalWebViewScreen; 