import React, { useEffect, useState, useContext } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { View, Text, FlatList, TouchableOpacity, Image, ActivityIndicator, StyleSheet, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { AuthContext } from '../contexts/AuthContext';
import axiosInstance from '../utils/axiosInstance';
import { Ionicons } from '@expo/vector-icons';
import HeaderBack from '../components/HeaderBack';

const targetAudienceLabels = {
  students: 'Học sinh (6-18 tuổi)',
  'university-students': 'Sinh viên (18-25 tuổi)',
  parents: 'Phụ huynh',
  teachers: 'Giáo viên',
  adults: 'Người lớn (25-60 tuổi)',
  elderly: 'Người cao tuổi',
};

const programTypeLabels = {
  school: 'Trường học',
  community: 'Cộng đồng',
  online: 'Trực tuyến',
  pilot: 'Thí điểm',
  other: 'Khác',
};

const surveyTypeLabels = {
  pre_program: 'Trước chương trình',
  post_program: 'Sau chương trình',
};

const statusLabels = {
  upcoming: 'Sắp diễn ra',
  ongoing: 'Đang diễn ra',
  completed: 'Đã hoàn thành',
  cancelled: 'Đã hủy',
};

const statusColors = {
  upcoming: '#1890ff',
  ongoing: '#52c41a',
  completed: '#8c8c8c',
  cancelled: '#ff4d4f',
};

const ProgramListScreen = () => {
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [registrationStatuses, setRegistrationStatuses] = useState({});
  const navigation = useNavigation();
  const { isAuthenticated } = useContext(AuthContext);

  useFocusEffect(
    React.useCallback(() => {
      loadPrograms();
    }, [isAuthenticated])
  );

  const loadPrograms = async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get('/programs/public');
      if (res.data.success) {
        setPrograms(res.data.data.programs);
        if (isAuthenticated) {
          const programIds = res.data.data.programs.map(p => p._id);
          const statuses = await checkMultipleRegistrationStatuses(programIds);
          setRegistrationStatuses(statuses);
        }
      } else {
        setError('Không thể tải danh sách chương trình');
      }
    } catch (e) {
      setError('Có lỗi xảy ra khi tải danh sách chương trình');
    } finally {
      setLoading(false);
    }
  };

  // Thêm hàm kiểm tra trạng thái đăng ký nhiều chương trình
  const checkMultipleRegistrationStatuses = async (programIds) => {
    try {
      const res = await axiosInstance.post('/programs/check-registration-statuses', { programIds });
      if (res.data.success) {
        return res.data.data;
      }
      return {};
    } catch (e) {
      // fallback: tất cả false
      const statusMap = {};
      programIds.forEach(id => { statusMap[id] = false; });
      return statusMap;
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return `${date.getDate().toString().padStart(2, '0')}/${(date.getMonth()+1).toString().padStart(2, '0')}/${date.getFullYear()} ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
  };

  const renderSurveyInfo = (surveys) => {
    if (!surveys || surveys.length === 0) {
      return (
        <View style={styles.surveyInfoRow}>
          <Ionicons name="warning" size={14} color="#ff9800" />
          <Text style={styles.surveyInfoText}>Không có khảo sát</Text>
        </View>
      );
    }
    return (
      <View style={styles.surveyInfoRow}>
        <Ionicons name="checkmark-circle" size={14} color="#52c41a" />
        <Text style={styles.surveyInfoText}>{surveys.length} khảo sát</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginLeft: 8 }}>
          {surveys.map((survey, idx) => (
            <View key={idx} style={styles.surveyTypeBadge}>
              <Text style={{ fontSize: 11 }}>{surveyTypeLabels[survey.surveyType] || survey.surveyType}</Text>
            </View>
          ))}
        </View>
      </View>
    );
  };

  const getActionButton = (program) => {
    const registrationStatus = registrationStatuses[program._id];
    if (registrationStatus) {
      return (
        <View style={styles.actionBtnDisabled}>
          <Ionicons name="checkmark-circle" size={16} color="#52c41a" />
          <Text style={{ marginLeft: 4, color: '#52c41a' }}>Đã đăng ký</Text>
        </View>
      );
    }
    if (program.status === 'completed') {
      return (
        <View style={styles.actionBtnDisabled}>
          <Text style={{ color: '#8c8c8c' }}>Đã kết thúc</Text>
        </View>
      );
    }
    if (program.status === 'cancelled') {
      return (
        <View style={styles.actionBtnDisabled}>
          <Text style={{ color: '#ff4d4f' }}>Đã hủy</Text>
        </View>
      );
    }
    if (program.status === 'upcoming' && new Date() > new Date(program.registrationDeadline)) {
      return (
        <View style={styles.actionBtnDisabled}>
          <Text style={{ color: '#8c8c8c' }}>Hết hạn đăng ký</Text>
        </View>
      );
    }
    if (program.status === 'ongoing') {
      return (
        <View style={styles.actionBtnDisabled}>
          <Text style={{ color: '#52c41a' }}>Đang diễn ra</Text>
        </View>
      );
    }
    return (
      <TouchableOpacity
        style={styles.actionBtn}
        onPress={() => navigation.navigate('ProgramDetail', { id: program._id })}
      >
        <Text style={{ color: '#fff', fontWeight: 'bold' }}>Đăng ký ngay</Text>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#1890ff" />
        <Text style={{ marginTop: 12 }}>Đang tải...</Text>
      </View>
    );
  }
  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={{ color: 'red' }}>{error}</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#f5f6fa' }}>
      <HeaderBack title="Chương trình" onBack={() => navigation.goBack()} />
      <FlatList
        data={programs}
        keyExtractor={item => item._id}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <TouchableOpacity onPress={() => navigation.navigate('ProgramDetail', { id: item._id })}>
              <Image
                source={item.thumbnailUrl ? { uri: item.thumbnailUrl } : require('../../assets/banner_img.png')}
                style={styles.image}
                resizeMode="cover"
              />
            </TouchableOpacity>
            <View style={styles.cardContent}>
              <View style={styles.statusRow}>
                <Text style={[styles.statusBadge, { backgroundColor: statusColors[item.status] }]}>{statusLabels[item.status]}</Text>
                <Text style={styles.programType}><Ionicons name="document-text" size={14} /> {programTypeLabels[item.programType] || item.programType}</Text>
              </View>
              <Text style={styles.title}>{item.title}</Text>
              <View style={styles.infoRow}><Ionicons name="location" size={14} color="#1890ff" /><Text style={styles.infoText}>{item.location || 'Chưa xác định địa điểm'}</Text></View>
              <View style={styles.infoRow}><Ionicons name="people" size={14} color="#1890ff" /><Text style={styles.infoText}>{item.participantCount || 0} người tham gia</Text></View>
              <View style={styles.infoRow}><Ionicons name="calendar" size={14} color="#1890ff" /><Text style={styles.infoText}>{formatDate(item.startDate)} - {formatDate(item.endDate)}</Text></View>
              <View style={styles.infoRow}><Ionicons name="locate" size={14} color="#1890ff" /><Text style={styles.infoText}>{item.targetAudience?.map(a => targetAudienceLabels[a] || a).join(', ')}</Text></View>
              {renderSurveyInfo(item.surveys)}
              <View style={{ flexDirection: 'row', marginTop: 10 }}>
                <TouchableOpacity
                  style={styles.detailBtn}
                  onPress={() => navigation.navigate('ProgramDetail', { id: item._id })}
                >
                  <Text style={{ color: '#1890ff', fontWeight: 'bold' }}>Xem chi tiết</Text>
                  <Ionicons name="chevron-forward" size={16} color="#1890ff" style={{ marginLeft: 4 }} />
                </TouchableOpacity>
                {getActionButton(item)}
              </View>
            </View>
          </View>
        )}
        ListEmptyComponent={<Text style={{ textAlign: 'center', marginTop: 32 }}>Chưa có chương trình nào</Text>}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  card: { backgroundColor: '#fff', borderRadius: 12, marginBottom: 20, overflow: 'hidden', elevation: 2 },
  image: { width: '100%', height: 160, backgroundColor: '#eee' },
  cardContent: { padding: 14 },
  statusRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  statusBadge: { color: '#fff', fontWeight: 'bold', fontSize: 12, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2, marginRight: 8 },
  programType: { fontSize: 12, color: '#555', flexDirection: 'row', alignItems: 'center' },
  title: { fontSize: 17, fontWeight: 'bold', marginBottom: 6, color: '#222' },
  infoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 2 },
  infoText: { marginLeft: 6, fontSize: 13, color: '#444' },
  surveyInfoRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  surveyInfoText: { marginLeft: 4, fontSize: 12, color: '#666' },
  surveyTypeBadge: { backgroundColor: '#e6f7ff', borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2, marginRight: 4, marginTop: 2 },
  actionBtn: { backgroundColor: '#1890ff', borderRadius: 6, paddingHorizontal: 14, paddingVertical: 8, marginLeft: 8 },
  actionBtnDisabled: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f0f0f0', borderRadius: 6, paddingHorizontal: 14, paddingVertical: 8, marginLeft: 8 },
  detailBtn: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#1890ff', borderRadius: 6, paddingHorizontal: 12, paddingVertical: 8 },
});

export default ProgramListScreen; 