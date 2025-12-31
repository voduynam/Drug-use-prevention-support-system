import React, { useEffect, useState, useContext } from 'react';
import { View, Text, Image, TouchableOpacity, ActivityIndicator, StyleSheet, ScrollView, Alert, SafeAreaView } from 'react-native';
import { useRoute, useNavigation, useFocusEffect } from '@react-navigation/native';
import { AuthContext } from '../contexts/AuthContext';
import axiosInstance from '../utils/axiosInstance';
import { Ionicons } from '@expo/vector-icons';
import ProgramSurveys from '../components/ProgramSurveys';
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

const ProgramDetailScreen = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { id } = route.params;
  const { isAuthenticated } = useContext(AuthContext);
  const [program, setProgram] = useState(null);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);
  const [registrationStatus, setRegistrationStatus] = useState(null);
  const [surveyCompletion, setSurveyCompletion] = useState([]);

  useEffect(() => {
    loadProgramDetail();
  }, [id, isAuthenticated]);

  useFocusEffect(
    React.useCallback(() => {
      if (program?._id) {
        axiosInstance.get(`/programs/${program._id}/survey-completion`).then(res => {
          if (res.data.success) setSurveyCompletion(res.data.data || []);
          else setSurveyCompletion([]);
        }).catch(() => setSurveyCompletion([]));
      }
    }, [program?._id])
  );

  const loadProgramDetail = async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get(`/programs/public/${id}`);
      if (res.data.success) {
        setProgram(res.data.data);
        if (isAuthenticated) {
          await checkRegistrationStatus();
        }
      } else {
        Alert.alert('Lỗi', 'Không tìm thấy chương trình', [
          { text: 'Quay lại', onPress: () => navigation.goBack() },
        ]);
      }
    } catch (e) {
      Alert.alert('Lỗi', 'Không thể tải thông tin chương trình', [
        { text: 'Quay lại', onPress: () => navigation.goBack() },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const checkRegistrationStatus = async () => {
    try {
      const res = await axiosInstance.post('/programs/check-registration-statuses', { programIds: [id] });
      if (res.data.success) {
        setRegistrationStatus(res.data.data[id] || null);
      }
    } catch (e) {
      setRegistrationStatus(null);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return `${date.getDate().toString().padStart(2, '0')}/${(date.getMonth()+1).toString().padStart(2, '0')}/${date.getFullYear()} ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
  };

  const canRegister = () => {
    if (!program) return false;
    const now = new Date();
    const deadline = new Date(program.registrationDeadline);
    return program.status === 'upcoming' && now <= deadline && !registrationStatus;
  };

  const canUnregister = () => {
    if (!program || !registrationStatus) return false;
    if (registrationStatus === 'attended' || registrationStatus === 'completed') return false;
    const now = new Date();
    const startDate = new Date(program.startDate);
    return now < startDate;
  };

  const handleRegister = async () => {
    if (!isAuthenticated) {
      Alert.alert('Chưa đăng nhập', 'Bạn cần đăng nhập để đăng ký.', [
        { text: 'Đăng nhập', onPress: () => navigation.navigate('Login') },
        { text: 'Hủy', style: 'cancel' },
      ]);
      return;
    }
    try {
      setRegistering(true);
      const res = await axiosInstance.post(`/programs/${id}/register`);
      if (res.data.success) {
        setRegistrationStatus('registered');
        setProgram(prev => ({ ...prev, participantCount: (prev.participantCount || 0) + 1 }));
        Alert.alert('Thành công', 'Bạn đã đăng ký tham gia chương trình.');
      } else {
        Alert.alert('Lỗi', res.data.message || 'Đăng ký thất bại.');
      }
    } catch (e) {
      Alert.alert('Lỗi', 'Đăng ký thất bại.');
    } finally {
      setRegistering(false);
    }
  };

  const handleUnregister = async () => {
    Alert.alert('Hủy đăng ký', 'Bạn có chắc chắn muốn hủy đăng ký?', [
      { text: 'Hủy đăng ký', style: 'destructive', onPress: async () => {
        try {
          setRegistering(true);
          const res = await axiosInstance.delete(`/programs/${id}/register`);
          console.log(res);
          if (res.data.success) {
            setRegistrationStatus(null);
            setProgram(prev => ({ ...prev, participantCount: Math.max(0, (prev.participantCount || 1) - 1) }));
            Alert.alert('Đã hủy', 'Bạn đã hủy đăng ký chương trình.');
          } else {
            Alert.alert('Lỗi', res.data.message || 'Hủy đăng ký thất bại.');
          }
        } catch (e) {
          console.log(e);
          Alert.alert('Lỗi', 'Hủy đăng ký thất bại.');
        } finally {
          setRegistering(false);
        }
      } },
      { text: 'Giữ lại', style: 'cancel' },
    ]);
  };

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#f5f6fa' }}>
        <HeaderBack title="Chi tiết chương trình" onBack={() => navigation.goBack()} />
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#1890ff" />
          <Text style={{ marginTop: 12 }}>Đang tải...</Text>
        </View>
      </SafeAreaView>
    );
  }
  if (!program) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#f5f6fa' }}>
        <HeaderBack title="Chi tiết chương trình" onBack={() => navigation.goBack()} />
        <View style={styles.centered}>
          <Text style={{ color: 'red' }}>Không tìm thấy chương trình</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f5f6fa' }}>
      <HeaderBack title={program.title} onBack={() => navigation.goBack()} />
      <ScrollView style={{ flex: 1 }}>
        <Image
          source={program.thumbnailUrl ? { uri: program.thumbnailUrl } : require('../../assets/banner_img.png')}
          style={styles.headerImage}
          resizeMode="cover"
        />
        <View style={styles.headerContent}>
          <View style={[styles.statusBadge, { backgroundColor: statusColors[program.status] }]}> 
            <Text style={{ color: '#fff', fontWeight: 'bold' }}>{statusLabels[program.status]}</Text>
          </View>
          <Text style={styles.title}>{program.title}</Text>
          <Text style={styles.description}>{program.description}</Text>
        </View>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}><Ionicons name="calendar" size={16} /> Thông tin thời gian</Text>
          <Text>Thời gian bắt đầu: {formatDate(program.startDate)}</Text>
          <Text>Thời gian kết thúc: {formatDate(program.endDate)}</Text>
          <Text>Hạn đăng ký: {formatDate(program.registrationDeadline)}</Text>
        </View>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}><Ionicons name="location" size={16} /> Địa điểm</Text>
          <Text>{program.location || 'Chưa xác định địa điểm'}</Text>
        </View>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}><Ionicons name="people" size={16} /> Người tham gia</Text>
          <Text>{program.participantCount || 0} người đã tham gia</Text>
        </View>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}><Ionicons name="locate" size={16} /> Đối tượng tham gia</Text>
          <Text>{program.targetAudience?.map(a => targetAudienceLabels[a] || a).join(', ')}</Text>
        </View>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}><Ionicons name="document-text" size={16} /> Loại chương trình</Text>
          <Text>{programTypeLabels[program.programType] || program.programType}</Text>
        </View>
        {program.surveys && program.surveys.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}><Ionicons name="document-text" size={16} /> Khảo sát</Text>
            <Text>{program.surveys.length} khảo sát được thiết lập cho chương trình này:</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 4 }}>
              {program.surveys.map((survey, idx) => (
                <View key={idx} style={styles.surveyTypeBadge}>
                  <Text style={{ fontSize: 11 }}>{surveyTypeLabels[survey.surveyType] || survey.surveyType}</Text>
                </View>
              ))}
            </View>
          </View>
        )}
        <View style={styles.section}>
          {canRegister() ? (
            <TouchableOpacity style={styles.registerBtn} onPress={handleRegister} disabled={registering}>
              <Text style={{ color: '#fff', fontWeight: 'bold' }}>{registering ? 'Đang đăng ký...' : 'Đăng ký tham gia'}</Text>
            </TouchableOpacity>
          ) : registrationStatus ? (
            <View>
              <View style={styles.registeredStatus}>
                <Ionicons name="checkmark-circle" size={20} color="#52c41a" />
                <Text style={{ marginLeft: 6, color: '#52c41a', fontWeight: 'bold' }}>
                  {registrationStatus === 'registered' && 'Đã đăng ký'}
                  {registrationStatus === 'attended' && 'Đã tham gia'}
                  {registrationStatus === 'completed' && 'Đã hoàn thành'}
                </Text>
              </View>
              {canUnregister() ? (
                <TouchableOpacity style={styles.unregisterBtn} onPress={handleUnregister} disabled={registering}>
                  <Text style={{ color: '#d33', fontWeight: 'bold' }}>{registering ? 'Đang hủy...' : 'Hủy đăng ký'}</Text>
                </TouchableOpacity>
              ) : (
                <Text style={{ color: '#888', marginTop: 6 }}>
                  {registrationStatus === 'attended' && 'Không thể hủy đăng ký sau khi đã tham gia'}
                  {registrationStatus === 'completed' && 'Không thể hủy đăng ký sau khi đã hoàn thành'}
                  {registrationStatus === 'registered' && 'Không thể hủy đăng ký sau khi chương trình bắt đầu'}
                </Text>
              )}
            </View>
          ) : (
            <Text style={{ color: '#888' }}>
              {program.status === 'completed' && 'Chương trình đã kết thúc'}
              {program.status === 'cancelled' && 'Chương trình đã bị hủy'}
              {program.status === 'ongoing' && 'Chương trình đang diễn ra'}
              {program.status === 'upcoming' && new Date() > new Date(program.registrationDeadline) && 'Đã hết hạn đăng ký'}
            </Text>
          )}
        </View>

        {/* Hiển thị khảo sát chương trình nếu đã đăng ký */}
        {registrationStatus && (
          <ProgramSurveys program={program} registrationStatus={registrationStatus} />
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  headerImage: { width: '100%', height: 180, backgroundColor: '#eee' },
  headerContent: { padding: 16, backgroundColor: '#fff', borderBottomLeftRadius: 16, borderBottomRightRadius: 16, marginBottom: 8 },
  statusBadge: { alignSelf: 'flex-start', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2, marginTop: 4, marginBottom: 8 },
  title: { fontSize: 20, fontWeight: 'bold', color: '#222', marginBottom: 6 },
  description: { fontSize: 14, color: '#444', marginBottom: 8 },
  section: { backgroundColor: '#fff', borderRadius: 12, padding: 14, marginHorizontal: 12, marginTop: 12 },
  sectionTitle: { fontWeight: 'bold', fontSize: 15, marginBottom: 6, color: '#1890ff', flexDirection: 'row', alignItems: 'center' },
  surveyTypeBadge: { backgroundColor: '#e6f7ff', borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2, marginRight: 4, marginTop: 2 },
  registerBtn: { backgroundColor: '#1890ff', borderRadius: 6, paddingHorizontal: 14, paddingVertical: 12, alignItems: 'center', marginTop: 8 },
  unregisterBtn: { backgroundColor: '#fff0f0', borderRadius: 6, paddingHorizontal: 14, paddingVertical: 12, alignItems: 'center', marginTop: 8, borderWidth: 1, borderColor: '#d33' },
  registeredStatus: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
});

export default ProgramDetailScreen; 