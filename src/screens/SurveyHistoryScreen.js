import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, ActivityIndicator, StyleSheet, SafeAreaView, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import surveyService from '../services/surveyService';
import HeaderBack from '../components/HeaderBack';
import { Ionicons } from '@expo/vector-icons';

const SurveyHistoryScreen = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigation = useNavigation();

  useEffect(() => {
    const loadHistory = async () => {
      try {
        setLoading(true);
        const response = await surveyService.getUserSurveyHistory();
        if (response.success) {
          setHistory(response.data || []);
        } else {
          setError(response.message || 'Không thể tải lịch sử khảo sát');
        }
      } catch (err) {
        setError('Không thể tải lịch sử khảo sát');
      } finally {
        setLoading(false);
      }
    };
    loadHistory();
  }, []);

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getRiskLevelColor = (riskLevel) => {
    const colors = {
      low: '#84cc16',
      moderate: '#eab308',
      high: '#f97316',
      severe: '#ef4444',
    };
    return colors[riskLevel] || '#6b7280';
  };

  const getRiskLevelText = (riskLevel) => {
    const texts = {
      low: 'Nguy cơ thấp',
      moderate: 'Nguy cơ trung bình',
      high: 'Nguy cơ cao',
      severe: 'Nguy cơ nghiêm trọng',
    };
    return texts[riskLevel] || 'Chưa xác định';
  };

  const renderHistoryItem = ({ item }) => (
    <TouchableOpacity
      style={styles.historyItem}
      onPress={() => {
        if (item.surveyId && item.submissionId) {
          navigation.navigate('SurveyResultScreen', {
            surveyId: item.surveyId,
            submissionId: item.submissionId,
          });
        }
      }}
    >
      <View style={styles.historyHeader}>
        <Text style={styles.surveyTitle}>{item.surveyTitle || 'Khảo sát'}</Text>
        <View style={[styles.riskBadge, { backgroundColor: getRiskLevelColor(item.riskLevel) }]}>
          <Text style={styles.riskBadgeText}>{getRiskLevelText(item.riskLevel)}</Text>
        </View>
      </View>
      
      <View style={styles.historyMeta}>
        <View style={styles.metaItem}>
          <Ionicons name="calendar" size={16} color="#666" />
          <Text style={styles.metaText}>{formatDate(item.submittedAt)}</Text>
        </View>
        {item.score && (
          <View style={styles.metaItem}>
            <Ionicons name="trophy" size={16} color="#666" />
            <Text style={styles.metaText}>Điểm: {item.score}</Text>
          </View>
        )}
      </View>
      
      {item.description && (
        <Text style={styles.description}>{item.description}</Text>
      )}
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#f6f8fa' }}>
        <HeaderBack title="Lịch sử khảo sát" onBack={() => navigation.goBack()} />
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#4CAF50" />
          <Text style={styles.loadingText}>Đang tải lịch sử khảo sát...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#f6f8fa' }}>
        <HeaderBack title="Lịch sử khảo sát" onBack={() => navigation.goBack()} />
        <View style={styles.center}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={() => navigation.goBack()}>
            <Text style={styles.retryButtonText}>Thử lại</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f6f8fa' }}>
      <HeaderBack title="Lịch sử khảo sát" onBack={() => navigation.goBack()} />
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Lịch sử đánh giá</Text>
          <Text style={styles.headerSubtitle}>
            Xem lại các bài khảo sát đã hoàn thành và kết quả đánh giá
          </Text>
        </View>

        {history.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="trending-up" size={48} color="#ccc" />
            <Text style={styles.emptyTitle}>Chưa có lịch sử khảo sát</Text>
            <Text style={styles.emptyText}>
              Bạn chưa hoàn thành bài khảo sát nào. Hãy bắt đầu với bài đánh giá đầu tiên!
            </Text>
            <TouchableOpacity
              style={styles.startButton}
              onPress={() => navigation.navigate('Surveys')}
            >
              <Text style={styles.startButtonText}>Bắt đầu khảo sát</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <FlatList
            data={history}
            keyExtractor={(item) => item._id || item.submissionId}
            renderItem={renderHistoryItem}
            contentContainerStyle={{ paddingBottom: 24 }}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#f6f8fa', 
    padding: 16 
  },
  header: {
    marginBottom: 24,
  },
  headerTitle: { 
    fontSize: 24, 
    fontWeight: 'bold', 
    marginBottom: 8, 
    color: '#232348' 
  },
  headerSubtitle: { 
    fontSize: 16, 
    color: '#6464af', 
    lineHeight: 22 
  },
  historyItem: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  surveyTitle: { 
    fontSize: 18, 
    fontWeight: 'bold', 
    color: '#232348',
    flex: 1,
    marginRight: 12,
  },
  riskBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  riskBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fff',
  },
  historyMeta: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 8,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 14,
    color: '#666',
  },
  description: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  startButton: {
    backgroundColor: '#4f46e5',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  startButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  center: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center',
    padding: 24,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  errorText: {
    fontSize: 16,
    color: '#ef4444',
    textAlign: 'center',
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: '#4f46e5',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
});

export default SurveyHistoryScreen; 