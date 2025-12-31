import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  ScrollView,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import HeaderBack from '../components/HeaderBack';
import refundRequestService from '../services/refundRequestService';

const CreateRefundRequestScreen = ({ route, navigation }) => {
  const { appointmentId, paymentId, amount } = route.params;
  
  const [reason, setReason] = useState('');
  const [refundAmount, setRefundAmount] = useState(amount?.toString() || '');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!reason.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập lý do hoàn tiền');
      return;
    }

    if (!refundAmount || parseFloat(refundAmount) <= 0) {
      Alert.alert('Lỗi', 'Vui lòng nhập số tiền hợp lệ');
      return;
    }

    if (parseFloat(refundAmount) > amount) {
      Alert.alert('Lỗi', 'Số tiền hoàn không được lớn hơn số tiền đã thanh toán');
      return;
    }

    try {
      setLoading(true);
      
      const result = await refundRequestService.createRefundRequest(
        paymentId,
        reason.trim(),
        appointmentId
      );

      if (result.success) {
        Alert.alert(
          'Thành công',
          'Yêu cầu hoàn tiền đã được gửi. Chúng tôi sẽ xem xét và phản hồi sớm nhất.',
          [
            {
              text: 'OK',
              onPress: () => {
                navigation.navigate('MyRefundRequests');
              }
            }
          ]
        );
      } else {
        Alert.alert('Lỗi', result.message || 'Không thể tạo yêu cầu hoàn tiền');
      }
    } catch (error) {
      console.error('Error creating refund request:', error);
      Alert.alert('Lỗi', error.message || 'Không thể tạo yêu cầu hoàn tiền');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <HeaderBack 
        title="Tạo yêu cầu hoàn tiền" 
        onBack={() => navigation.goBack()} 
      />
      
      <ScrollView style={styles.content}>
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>Thông tin thanh toán</Text>
          <Text style={styles.infoText}>Số tiền đã thanh toán: {amount?.toLocaleString()} VND</Text>
          <Text style={styles.infoText}>Phương thức: PayPal</Text>
        </View>

        <View style={styles.formContainer}>
          <Text style={styles.label}>Lý do hoàn tiền *</Text>
          <TextInput
            style={styles.textInput}
            value={reason}
            onChangeText={setReason}
            placeholder="Nhập lý do bạn muốn hoàn tiền..."
            multiline
            numberOfLines={4}
            maxLength={500}
          />
          <Text style={styles.charCount}>{reason.length}/500</Text>

          <Text style={styles.label}>Số tiền muốn hoàn *</Text>
          <TextInput
            style={styles.textInput}
            value={refundAmount}
            onChangeText={setRefundAmount}
            placeholder="Nhập số tiền muốn hoàn"
            keyboardType="numeric"
          />
          <Text style={styles.hint}>
            Tối đa: {amount?.toLocaleString()} VND
          </Text>
        </View>

        <View style={styles.termsContainer}>
          <Text style={styles.termsTitle}>Điều kiện hoàn tiền:</Text>
          <Text style={styles.termsText}>• Chỉ áp dụng cho thanh toán qua PayPal</Text>
          <Text style={styles.termsText}>• Cuộc hẹn phải đã hoàn thành</Text>
          <Text style={styles.termsText}>• Số tiền hoàn không vượt quá số tiền đã thanh toán</Text>
          <Text style={styles.termsText}>• Yêu cầu sẽ được xem xét trong 3-5 ngày làm việc</Text>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.submitButton, loading && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <>
              <Ionicons name="send-outline" size={20} color="#fff" />
              <Text style={styles.submitButtonText}>Gửi yêu cầu</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  infoCard: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 8,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  formContainer: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 8,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fff',
    marginBottom: 5,
  },
  charCount: {
    fontSize: 12,
    color: '#999',
    textAlign: 'right',
    marginBottom: 15,
  },
  hint: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
  },
  termsContainer: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 8,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  termsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  termsText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  footer: {
    padding: 20,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  submitButton: {
    backgroundColor: '#1890ff',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    borderRadius: 8,
  },
  submitButtonDisabled: {
    backgroundColor: '#ccc',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});

export default CreateRefundRequestScreen; 