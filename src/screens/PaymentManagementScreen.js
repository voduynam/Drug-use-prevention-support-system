import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  RefreshControl,
  Modal,
  ScrollView,
} from 'react-native';
import paymentService from '../services/paymentService';
import { Ionicons } from '@expo/vector-icons';
import { useSelector } from 'react-redux';

const PaymentManagementScreen = ({ navigation }) => {
  const user = useSelector((state) => state.auth.user);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [filters, setFilters] = useState({
    status: '',
    refType: '',
    page: 1
  });
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    pages: 0
  });

  useEffect(() => {
    fetchPaymentHistory();
  }, [filters]);

  const fetchPaymentHistory = async () => {
    try {
      setLoading(true);
      const response = await paymentService.getPaymentHistory(filters);
      if (response.success) {
        setPayments(response.data.payments);
        setPagination(response.data.pagination);
      }
    } catch (err) {
      Alert.alert('Lỗi', 'Không thể tải lịch sử thanh toán');
      console.error('Error fetching payment history:', err);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchPaymentHistory();
    setRefreshing(false);
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
      page: 1
    }));
  };

  const handleViewDetail = async (paymentId) => {
    try {
      const response = await paymentService.getPaymentDetail(paymentId);
      if (response.success) {
        setSelectedPayment(response.data);
        setShowDetailModal(true);
      }
    } catch (err) {
      Alert.alert('Lỗi', 'Không thể tải chi tiết thanh toán');
    }
  };

  const handleCancelPayment = async (paymentId) => {
    Alert.alert(
      'Xác nhận hủy',
      'Bạn có chắc chắn muốn hủy thanh toán này?',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Đồng ý',
          onPress: async () => {
            try {
              const response = await paymentService.cancelPaymentSimple(paymentId);
              if (response.success) {
                Alert.alert('Thành công', 'Hủy thanh toán thành công');
                fetchPaymentHistory();
              }
            } catch (err) {
              Alert.alert('Lỗi', 'Không thể hủy thanh toán');
            }
          }
        }
      ]
    );
  };

  const formatAmount = (amount) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { color: '#f59e0b', text: 'Chờ thanh toán' },
      processing: { color: '#3b82f6', text: 'Đang xử lý' },
      completed: { color: '#10b981', text: 'Hoàn thành' },
      failed: { color: '#ef4444', text: 'Thất bại' },
      cancelled: { color: '#6b7280', text: 'Đã hủy' },
      refunded: { color: '#f59e0b', text: 'Đã hoàn tiền' }
    };

    const config = statusConfig[status] || { color: '#6b7280', text: status };
    
    return (
      <View style={[styles.statusBadge, { backgroundColor: config.color + '20' }]}>
        <Text style={[styles.statusText, { color: config.color }]}>
          {config.text}
        </Text>
      </View>
    );
  };

  const getTypeLabel = (refType) => {
    return refType === 'Appointment' ? 'Lịch hẹn tư vấn' : 'Khóa học';
  };

  const renderPaymentItem = ({ item }) => (
    <View style={styles.paymentCard}>
      <View style={styles.paymentHeader}>
        <Text style={styles.paymentTitle}>
          {item.description || `Thanh toán ${getTypeLabel(item.refType)}`}
        </Text>
        <Text style={styles.paymentAmount}>{formatAmount(item.amount)}</Text>
      </View>
      
      <View style={styles.paymentMeta}>
        <Text style={styles.paymentDate}>{formatDate(item.createdAt)}</Text>
        {getStatusBadge(item.status)}
        <Text style={styles.paymentType}>{getTypeLabel(item.refType)}</Text>
      </View>

      <View style={styles.paymentActions}>
        <TouchableOpacity
          style={styles.btnDetail}
          onPress={() => handleViewDetail(item._id)}
        >
          <Text style={styles.btnDetailText}>Chi tiết</Text>
        </TouchableOpacity>
        
        {item.status === 'processing' && (
          <TouchableOpacity
            style={styles.btnCancel}
            onPress={() => handleCancelPayment(item._id)}
          >
            <Text style={styles.btnCancelText}>Hủy</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons name="card-outline" size={64} color="#9ca3af" />
      <Text style={styles.emptyTitle}>Chưa có giao dịch thanh toán nào</Text>
      <Text style={styles.emptySubtitle}>
        Khi bạn thực hiện thanh toán, chúng sẽ xuất hiện ở đây
      </Text>
    </View>
  );

  if (loading && payments.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#667eea" />
        <Text style={styles.loadingText}>Đang tải lịch sử thanh toán...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Quản lý thanh toán</Text>
        <Text style={styles.headerSubtitle}>
          Xem và quản lý tất cả các giao dịch thanh toán của bạn
        </Text>
      </View>

      {/* Filters */}
      <View style={styles.filters}>
        <View style={styles.filterGroup}>
          <Text style={styles.filterLabel}>Trạng thái:</Text>
          <View style={styles.filterButtons}>
            <TouchableOpacity
              style={[
                styles.filterButton,
                filters.status === '' && styles.filterButtonActive
              ]}
              onPress={() => handleFilterChange('status', '')}
            >
              <Text style={[
                styles.filterButtonText,
                filters.status === '' && styles.filterButtonTextActive
              ]}>Tất cả</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.filterButton,
                filters.status === 'pending' && styles.filterButtonActive
              ]}
              onPress={() => handleFilterChange('status', 'pending')}
            >
              <Text style={[
                styles.filterButtonText,
                filters.status === 'pending' && styles.filterButtonTextActive
              ]}>Chờ thanh toán</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.filterButton,
                filters.status === 'completed' && styles.filterButtonActive
              ]}
              onPress={() => handleFilterChange('status', 'completed')}
            >
              <Text style={[
                styles.filterButtonText,
                filters.status === 'completed' && styles.filterButtonTextActive
              ]}>Hoàn thành</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.filterGroup}>
          <Text style={styles.filterLabel}>Loại:</Text>
          <View style={styles.filterButtons}>
            <TouchableOpacity
              style={[
                styles.filterButton,
                filters.refType === '' && styles.filterButtonActive
              ]}
              onPress={() => handleFilterChange('refType', '')}
            >
              <Text style={[
                styles.filterButtonText,
                filters.refType === '' && styles.filterButtonTextActive
              ]}>Tất cả</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.filterButton,
                filters.refType === 'Appointment' && styles.filterButtonActive
              ]}
              onPress={() => handleFilterChange('refType', 'Appointment')}
            >
              <Text style={[
                styles.filterButtonText,
                filters.refType === 'Appointment' && styles.filterButtonTextActive
              ]}>Lịch hẹn</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.filterButton,
                filters.refType === 'CourseEnrollment' && styles.filterButtonActive
              ]}
              onPress={() => handleFilterChange('refType', 'CourseEnrollment')}
            >
              <Text style={[
                styles.filterButtonText,
                filters.refType === 'CourseEnrollment' && styles.filterButtonTextActive
              ]}>Khóa học</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Payment List */}
      <FlatList
        data={payments}
        renderItem={renderPaymentItem}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.paymentList}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={renderEmptyState}
      />

      {/* Payment Detail Modal */}
      <Modal
        visible={showDetailModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowDetailModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Chi tiết thanh toán</Text>
              <TouchableOpacity
                onPress={() => setShowDetailModal(false)}
                style={styles.modalClose}
              >
                <Ionicons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>
            
            {selectedPayment && (
              <ScrollView style={styles.modalBody}>
                <View style={styles.detailSection}>
                  <Text style={styles.detailSectionTitle}>Thông tin cơ bản</Text>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Mô tả:</Text>
                    <Text style={styles.detailValue}>{selectedPayment.description}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Số tiền:</Text>
                    <Text style={styles.detailValue}>{formatAmount(selectedPayment.amount)}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Loại:</Text>
                    <Text style={styles.detailValue}>{getTypeLabel(selectedPayment.refType)}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Trạng thái:</Text>
                    <View style={styles.detailValue}>
                      {getStatusBadge(selectedPayment.status)}
                    </View>
                  </View>
                </View>

                <View style={styles.detailSection}>
                  <Text style={styles.detailSectionTitle}>Thông tin thời gian</Text>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Tạo lúc:</Text>
                    <Text style={styles.detailValue}>{formatDate(selectedPayment.createdAt)}</Text>
                  </View>
                  {selectedPayment.paidAt && (
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Thanh toán lúc:</Text>
                      <Text style={styles.detailValue}>{formatDate(selectedPayment.paidAt)}</Text>
                    </View>
                  )}
                  {selectedPayment.expiredAt && (
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Hết hạn:</Text>
                      <Text style={styles.detailValue}>{formatDate(selectedPayment.expiredAt)}</Text>
                    </View>
                  )}
                </View>

                {selectedPayment.gatewayResponse && (
                  <View style={styles.detailSection}>
                    <Text style={styles.detailSectionTitle}>Thông tin giao dịch</Text>
                    {selectedPayment.gatewayResponse.transactionId && (
                      <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Mã giao dịch:</Text>
                        <Text style={styles.detailValue}>{selectedPayment.gatewayResponse.transactionId}</Text>
                      </View>
                    )}
                    {selectedPayment.gatewayResponse.gatewayOrderId && (
                      <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Mã đơn hàng:</Text>
                        <Text style={styles.detailValue}>{selectedPayment.gatewayResponse.gatewayOrderId}</Text>
                      </View>
                    )}
                  </View>
                )}

                {selectedPayment.refundInfo && (
                  <View style={styles.detailSection}>
                    <Text style={styles.detailSectionTitle}>Thông tin hoàn tiền</Text>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Số tiền hoàn:</Text>
                      <Text style={styles.detailValue}>{formatAmount(selectedPayment.refundInfo.refundAmount)}</Text>
                    </View>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Lý do:</Text>
                      <Text style={styles.detailValue}>{selectedPayment.refundInfo.refundReason}</Text>
                    </View>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Ngày hoàn:</Text>
                      <Text style={styles.detailValue}>{formatDate(selectedPayment.refundInfo.refundedAt)}</Text>
                    </View>
                  </View>
                )}
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    backgroundColor: '#667eea',
    padding: 20,
    paddingTop: 40,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  filters: {
    backgroundColor: 'white',
    padding: 16,
    margin: 16,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  filterGroup: {
    marginBottom: 16,
  },
  filterLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  filterButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f1f5f9',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  filterButtonActive: {
    backgroundColor: '#667eea',
    borderColor: '#667eea',
  },
  filterButtonText: {
    fontSize: 14,
    color: '#64748b',
  },
  filterButtonTextActive: {
    color: 'white',
  },
  paymentList: {
    padding: 16,
  },
  paymentCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  paymentHeader: {
    marginBottom: 12,
  },
  paymentTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  paymentAmount: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#667eea',
  },
  paymentMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  paymentDate: {
    fontSize: 14,
    color: '#666',
  },
  paymentType: {
    fontSize: 12,
    color: '#64748b',
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  paymentActions: {
    flexDirection: 'row',
    gap: 12,
  },
  btnDetail: {
    backgroundColor: '#667eea',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    flex: 1,
  },
  btnDetailText: {
    color: 'white',
    textAlign: 'center',
    fontWeight: '600',
  },
  btnCancel: {
    backgroundColor: '#ef4444',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    flex: 1,
  },
  btnCancelText: {
    color: 'white',
    textAlign: 'center',
    fontWeight: '600',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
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
  emptyState: {
    alignItems: 'center',
    padding: 40,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 12,
    width: '90%',
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  modalClose: {
    padding: 4,
  },
  modalBody: {
    padding: 20,
  },
  detailSection: {
    marginBottom: 24,
  },
  detailSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    paddingBottom: 8,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f8fafc',
  },
  detailLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#555',
    flex: 1,
  },
  detailValue: {
    fontSize: 14,
    color: '#333',
    flex: 2,
    textAlign: 'right',
  },
});

export default PaymentManagementScreen; 