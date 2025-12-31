import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, StyleSheet, SafeAreaView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import HeaderBack from '../components/HeaderBack';
import surveyService from '../services/surveyService';
import { Ionicons } from '@expo/vector-icons';

const SurveysScreen = () => {
  const [surveys, setSurveys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statistics, setStatistics] = useState(null);
  const navigation = useNavigation();

  useEffect(() => {
    const loadSurveys = async () => {
      try {
        setLoading(true);
        const response = await surveyService.getAllSurveysForAssessment();
        if (response.success) {
          setSurveys(response.data || []);
        } else {
          setError(response.message || 'Không thể tải danh sách khảo sát');
        }
      } catch (err) {
        setError('Không thể tải danh sách khảo sát');
      } finally {
        setLoading(false);
      }
    };
    loadSurveys();
  }, []);

  const getIconForSurveyType = (type) => {
    const iconMap = {
      ASSIST: <Ionicons name="book" size={28} color="#4f46e5" />,
      CRAFFT: <Ionicons name="person" size={28} color="#4f46e5" />,
      'DAST-10': <Ionicons name="person" size={28} color="#4f46e5" />,
    };
    return iconMap[type] || <Ionicons name="document-text" size={28} color="#4f46e5" />;
  };

  const getBadgeForSurveyType = (type) => {
    const badgeMap = {
      ASSIST: 'Sàng lọc chất',
      CRAFFT: 'Đánh giá thanh thiếu niên',
      'DAST-10': 'Tầm soát ma túy',
    };
    return badgeMap[type] || 'Khảo sát';
  };

  const renderSurveyItem = ({ item }) => (
    <TouchableOpacity
      style={styles.surveyItem}
      onPress={() => navigation.navigate('SurveyDetailScreen', { surveyId: item._id })}
    >
      <View style={styles.surveyHeader}>
        <View style={styles.surveyIcon}>
          {getIconForSurveyType(item.type)}
        </View>
        <View style={styles.surveyInfo}>
          <Text style={styles.surveyTitle}>{item.title}</Text>
          <Text style={styles.surveyDesc}>{item.description}</Text>
          <View style={styles.surveyMeta}>
            <View style={styles.metaItem}>
              <Ionicons name="time" size={16} color="#666" />
              <Text style={styles.metaText}>{item.estimated_duration || '5-10 min'}</Text>
            </View>
           
          </View>
        </View>
        <Ionicons name="chevron-forward" size={20} color="#4f46e5" />
      </View>
      <View style={styles.surveyBadge}>
        <Text style={styles.badgeText}>{getBadgeForSurveyType(item.type)}</Text>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#f6f8fa' }}>
        <HeaderBack title="Đánh giá & Khảo sát" onBack={() => navigation.goBack()} />
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#4CAF50" />
          <Text style={styles.loadingText}>Đang tải danh sách khảo sát...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#f6f8fa' }}>
        <HeaderBack title="Đánh giá & Khảo sát" onBack={() => navigation.goBack()} />
        <View style={styles.center}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={() => navigation.goBack()}>
            <Text style={styles.retryButtonText}>Thử lại</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (!surveys.length) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#f6f8fa' }}>
        <HeaderBack title="Đánh giá & Khảo sát" onBack={() => navigation.goBack()} />
        <View style={styles.center}>
          <Text style={styles.emptyText}>Không có khảo sát nào hiện có.</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f6f8fa' }}>
      <HeaderBack title="Đánh giá & Khảo sát" onBack={() => navigation.goBack()} />
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Trung Tâm Khảo Sát và Sàng lọc</Text>
          <Text style={styles.headerSubtitle}>
            Chọn các công cụ đánh giá phù hợp – kết quả bảo mật, phân tích tự động, hỗ trợ tư vấn cá nhân hóa.
          </Text>
        </View>

 
        <View style={styles.sectionHeader}>
          <View style={styles.sectionLeft}>
            <View style={styles.sectionIcon}>
              <Ionicons name="document-text" size={24} color="#4f46e5" />
            </View>
            <Text style={styles.sectionTitle}>Danh sách khảo sát</Text>
          </View>
          <View style={styles.surveyCountBadge}>
            <Text style={styles.surveyCountText}>{surveys.length}</Text>
          </View>
        </View>
        
        
        <FlatList
          data={surveys}
          keyExtractor={(item) => item._id}
          renderItem={renderSurveyItem}
          contentContainerStyle={{ paddingBottom: 24 }}
          showsVerticalScrollIndicator={false}
        />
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
  statsSection: {
    marginBottom: 24,
  },
  statCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4f46e5',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  sectionTitle: { 
    fontSize: 20, 
    fontWeight: '700', 
    color: '#1f2937',
    letterSpacing: 0.5,
  },
  surveyItem: {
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
  surveyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  surveyIcon: {
    marginRight: 16,
  },
  surveyInfo: {
    flex: 1,
  },
  surveyTitle: { 
    fontSize: 18, 
    fontWeight: 'bold', 
    color: '#232348', 
    marginBottom: 4 
  },
  surveyDesc: { 
    fontSize: 14, 
    color: '#666', 
    marginBottom: 8,
    lineHeight: 20 
  },
  surveyMeta: {
    flexDirection: 'row',
    gap: 16,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    color: '#666',
  },
  surveyBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#f0f4ff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#4f46e5',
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
  emptyText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    backgroundColor: '#f8fafc',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#4f46e5',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  surveyCountBadge: {
    backgroundColor: '#4f46e5',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    elevation: 2,
    shadowColor: '#4f46e5',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  surveyCountText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  sectionIcon: {
    marginRight: 8,
  },
  sectionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});

export default SurveysScreen; 