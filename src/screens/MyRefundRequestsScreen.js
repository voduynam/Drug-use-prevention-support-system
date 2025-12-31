import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  RefreshControl,
  ActivityIndicator,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import refundRequestService from '../services/refundRequestService';
import HeaderBack from '../components/HeaderBack';

const MyRefundRequestsScreen = ({ navigation }) => {
  const [refundRequests, setRefundRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchRefundRequests();
  }, []);

  const fetchRefundRequests = async () => {
    try {
      setLoading(true);
      const result = await refundRequestService.getUserRefundRequests();
      if (result.success) {
        setRefundRequests(result.data);
      }
    } catch (error) {
      Alert.alert('Lỗi', error.message || 'Không thể tải danh sách yêu cầu hoàn tiền');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchRefundRequests();
    setRefreshing(false);
  };

  // Đơn giản hóa status colors
  const getStatusColor = (status) => {
    const colors = {
      pending: '#faad14',    // Vàng - Chờ duyệt
      approved: '#52c41a',   // Xanh - Đã duyệt
      rejected: '#ff4d4f',   // Đỏ - Đã từ chối
      cancelled: '#8c8c8c',  // Xám - Đã hủy
    };
    return colors[status] || '#8c8c8c';
  };

  // Đơn giản hóa status text
  const getStatusText = (status) => {
    const texts = {
      pending: 'Chờ duyệt',
      approved: 'Đã duyệt',
      rejected: 'Đã từ chối',
      cancelled: 'Đã hủy',
    };
    return texts[status] || status;
  };

  // Đơn giản hóa cancel request
  const handleCancelRequest = (requestId) => {
    Alert.alert(
      'Hủy yêu cầu hoàn tiền',
      'Bạn có chắc muốn hủy yêu cầu này?',
      [
        { text: 'Không', style: 'cancel' },
        {
          text: 'Có, hủy',
          style: 'destructive',
          onPress: async () => {
            try {
              const result = await refundRequestService.cancelRefundRequest(requestId);
              if (result.success) {
                Alert.alert('Thành công', 'Đã hủy yêu cầu hoàn tiền');
                fetchRefundRequests();
              }
            } catch (error) {
              Alert.alert('Lỗi', 'Không thể hủy yêu cầu hoàn tiền');
            }
          },
        },
      ]
    );
  };

  const renderRefundRequest = ({ item }) => (
    <View style={styles.requestCard}>
      {/* Header với ID và Status */}
      <View style={styles.requestHeader}>
        <Text style={styles.requestId}>ID: {item._id.slice(-6).toUpperCase()}</Text>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>{getStatusText(item.status)}</Text>
        </View>
      </View>

      {/* Nội dung chính */}
      <View style={styles.requestContent}>
        {/* Số tiền hoàn */}
        <Text style={styles.amount}>
          {item.refundInfo?.refundAmount?.toLocaleString() || 'Chưa xác định'} VND
        </Text>
        
        {/* Lý do hoàn tiền */}
        <Text style={styles.reason} numberOfLines={2}>
          {item.reason}
        </Text>
        
        {/* Ngày tạo */}
        <Text style={styles.date}>
          {new Date(item.createdAt).toLocaleDateString('vi-VN')}
        </Text>
      </View>

      {/* Các nút hành động */}
      <View style={styles.requestActions}>
        {/* Nút xem chi tiết */}
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => navigation.navigate('RefundRequestDetail', { requestId: item._id })}
        >
          <Ionicons name="eye-outline" size={20} color="#1890ff" />
          <Text style={styles.actionText}>Xem chi tiết</Text>
        </TouchableOpacity>

        {/* Nút hủy (chỉ hiện khi đang chờ duyệt) */}
        {item.status === 'pending' && (
          <TouchableOpacity
            style={[styles.actionButton, styles.cancelButton]}
            onPress={() => handleCancelRequest(item._id)}
          >
            <Ionicons name="close-outline" size={20} color="#ff4d4f" />
            <Text style={[styles.actionText, { color: '#ff4d4f' }]}>Hủy</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#1890ff" />
        <Text style={styles.loadingText}>Đang tải...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <HeaderBack title="Yêu cầu hoàn tiền" onBack={() => navigation.goBack()} />

      {/* Nút tạo yêu cầu hoàn tiền */}
      <View style={styles.createRequestContainer}>
        <TouchableOpacity
          style={styles.createRequestButton}
          onPress={() => {
            Alert.alert(
              'Tạo yêu cầu hoàn tiền',
              'Bạn muốn tạo yêu cầu hoàn tiền cho cuộc hẹn nào?',
              [
                { text: 'Hủy', style: 'cancel' },
                { 
                  text: 'Từ lịch sử cuộc hẹn', 
                  onPress: () => {
                    navigation.goBack();
                    // Navigate to appointments history
                    setTimeout(() => {
                      navigation.navigate('Profile');
                    }, 100);
                  }
                }
              ]
            );
          }}
        >
          <Ionicons name="add-circle-outline" size={24} color="#fff" />
          <Text style={styles.createRequestButtonText}>Tạo yêu cầu hoàn tiền</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={refundRequests}
        renderItem={renderRefundRequest}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="receipt-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>Chưa có yêu cầu hoàn tiền nào</Text>
            
            {/* Hướng dẫn đơn giản */}
            <View style={styles.helpContainer}>
              <Text style={styles.helpTitle}>Cách tạo yêu cầu hoàn tiền:</Text>
              <Text style={styles.helpText}>1. Vào lịch sử cuộc hẹn</Text>
              <Text style={styles.helpText}>2. Chọn cuộc hẹn muốn hoàn tiền</Text>
              <Text style={styles.helpText}>3. Nhấn "Yêu cầu hoàn tiền"</Text>
            </View>
            
            <TouchableOpacity
              style={styles.createButton}
              onPress={() => {
                Alert.alert(
                  'Tạo yêu cầu hoàn tiền',
                  'Để tạo yêu cầu hoàn tiền, vui lòng vào lịch sử cuộc hẹn và chọn cuộc hẹn bạn muốn hoàn tiền.',
                  [
                    { text: 'Đóng', style: 'cancel' },
                    { 
                      text: 'Xem lịch sử cuộc hẹn', 
                      onPress: () => {
                        navigation.goBack();
                      }
                    }
                  ]
                );
              }}
            >
              <Text style={styles.createButtonText}>Hướng dẫn tạo yêu cầu</Text>
            </TouchableOpacity>
          </View>
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },

  listContainer: {
    padding: 16,
  },
  requestCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  requestHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  requestId: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
  },
  requestContent: {
    marginBottom: 12,
  },
  amount: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1890ff',
    marginBottom: 8,
  },
  reason: {
    fontSize: 14,
    color: '#333',
    marginBottom: 8,
    lineHeight: 20,
  },
  date: {
    fontSize: 12,
    color: '#666',
  },
  requestActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  cancelButton: {
    backgroundColor: '#fff2f0',
    borderRadius: 6,
  },
  actionText: {
    marginLeft: 4,
    fontSize: 14,
    color: '#1890ff',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 64,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    marginTop: 16,
    marginBottom: 24,
  },
  createButton: {
    backgroundColor: '#1890ff',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 6,
  },
  createButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
  },
  helpContainer: {
    marginTop: 20,
    marginBottom: 20,
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
  },
  helpTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
  },
  helpText: {
    fontSize: 14,
    color: '#555',
    marginBottom: 5,
  },
  createRequestContainer: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: '#1890ff',
    borderRadius: 8,
    paddingVertical: 15,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  createRequestButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  createRequestButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 8,
  },
});

export default MyRefundRequestsScreen; 