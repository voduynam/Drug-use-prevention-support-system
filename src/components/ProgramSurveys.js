import React, { useState, useEffect, useContext } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet, ScrollView, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { AuthContext } from '../contexts/AuthContext';
import axiosInstance from '../utils/axiosInstance';
import { Ionicons } from '@expo/vector-icons';

const surveyTypeLabels = {
  pre_program: 'Trước chương trình',
  post_program: 'Sau chương trình',
};

const getSurveyTypeColor = surveyType =>
  surveyType === 'pre_program' ? '#1890ff' : '#52c41a';

const ProgramSurveys = ({ program, registrationStatus }) => {
  const navigation = useNavigation();
  const { isAuthenticated } = useContext(AuthContext);
  const [availableSurveys, setAvailableSurveys] = useState([]);
  const [surveyCompletion, setSurveyCompletion] = useState([]);
  const [loading, setLoading] = useState(false);
  const [attendanceStatus, setAttendanceStatus] = useState(null);

  useEffect(() => {
    if (isAuthenticated && program._id && registrationStatus) {
      loadSurveysBasedOnStatus();
      // Lấy trạng thái attendance (attended/completed)
      axiosInstance.get('/programs/my-registrations').then(res => {
        if (res.data.success && Array.isArray(res.data.data.programs)) {
          const found = res.data.data.programs.find(p => p._id === program._id);
          setAttendanceStatus(found?.participationStatus || null);
        }
      });
    }
  }, [isAuthenticated, program._id, registrationStatus]);

  const loadSurveysBasedOnStatus = async () => {
    try {
      setLoading(true);
      const [availableResponse, completionResponse] = await Promise.all([
        axiosInstance.get(`/programs/${program._id}/available-surveys`),
        axiosInstance.get(`/programs/${program._id}/survey-completion`),
      ]);
      
      let surveys = availableResponse.data.success
        ? availableResponse.data.data.surveys || []
        : [];
      
      // Logic cải thiện: Cho phép làm khảo sát dựa trên trạng thái đăng ký
      if (registrationStatus === 'registered') {
        // Nếu đã đăng ký, có thể làm khảo sát trước chương trình
        surveys = surveys.filter(s => s.surveyType === 'pre_program');
      } else if (registrationStatus === 'attended' || registrationStatus === 'completed') {
        // Nếu đã tham gia hoặc hoàn thành, có thể làm khảo sát sau chương trình
        surveys = surveys.filter(s => s.surveyType === 'post_program');
      }
      
      // Nếu không có surveys từ API, sử dụng surveys từ program
      if (surveys.length === 0 && program.surveys && program.surveys.length > 0) {
        surveys = program.surveys.map(survey => ({
          id: survey._id,
          title: survey.title,
          description: survey.description,
          surveyType: survey.surveyType,
          canTake: true, // Cho phép làm
          status: 'active'
        }));
        
        // Filter dựa trên trạng thái đăng ký
        if (registrationStatus === 'registered') {
          surveys = surveys.filter(s => s.surveyType === 'pre_program');
        } else if (registrationStatus === 'attended' || registrationStatus === 'completed') {
          surveys = surveys.filter(s => s.surveyType === 'post_program');
        }
      }
      
      setAvailableSurveys(surveys);
      if (completionResponse.data.success) {
        setSurveyCompletion(completionResponse.data.data || []);
      }
    } catch (error) {
      console.error('Error loading surveys:', error);
      setAvailableSurveys([]);
      setSurveyCompletion([]);
    } finally {
      setLoading(false);
    }
  };

  const getSurveyStatus = survey => {
    const completion = surveyCompletion.find(c => c.surveyId === survey.id);
    if (completion?.isCompleted) {
      return {
        status: 'completed',
        text: 'Đã hoàn thành',
        color: '#52c41a',
        completedAt: completion.completedAt,
        submissionId: completion.submissionId,
      };
    }
    
    // Logic cải thiện: Cho phép làm khảo sát dựa trên trạng thái đăng ký
    if (survey.canTake !== false) {
      // Kiểm tra xem có thể làm khảo sát không dựa trên trạng thái đăng ký
      if (registrationStatus === 'registered' && survey.surveyType === 'pre_program') {
        return {
          status: 'available',
          text: 'Có thể làm ngay',
          color: '#1890ff',
        };
      } else if ((registrationStatus === 'attended' || registrationStatus === 'completed') && survey.surveyType === 'post_program') {
        return {
          status: 'available',
          text: 'Có thể làm ngay',
          color: '#1890ff',
        };
      } else {
        return {
          status: 'unavailable',
          text: survey.surveyType === 'pre_program' ? 'Cần đăng ký trước' : 'Cần tham gia chương trình trước',
          color: '#faad14',
        };
      }
    }
    
    return {
      status: 'unavailable',
      text: survey.reason || 'Chưa thể làm',
      color: '#faad14',
    };
  };

  const handleTakeSurvey = (surveyId, surveyType) => {
    if (!isAuthenticated) {
      Alert.alert('Chưa đăng nhập', 'Bạn cần đăng nhập để làm khảo sát.');
      return;
    }
    navigation.navigate('SurveyDetailScreen', {
      surveyId,
      programId: program._id,
      surveyType,
      isProgramSurvey: true,
    });
  };

  const handleViewResults = (surveyId, submissionId) => {
    navigation.navigate('SurveyResultScreen', {
      surveyId,
      submissionId,
      programId: program._id,
    });
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#1890ff" />
        <Text style={{ marginTop: 12 }}>Đang tải thông tin khảo sát...</Text>
      </View>
    );
  }

  // Logic cải thiện: Hiển thị surveys dựa trên trạng thái đăng ký
  let surveysToRender = availableSurveys;
  if (!availableSurveys || availableSurveys.length === 0) {
    // Nếu không có surveys từ API, sử dụng surveys từ program
    if (program.surveys && program.surveys.length > 0) {
      surveysToRender = program.surveys.map(survey => ({
        id: survey._id,
        title: survey.title,
        description: survey.description,
        surveyType: survey.surveyType,
        canTake: true, // Cho phép làm
        status: 'active'
      }));
      
      // Filter dựa trên trạng thái đăng ký
      if (registrationStatus === 'registered') {
        surveysToRender = surveysToRender.filter(s => s.surveyType === 'pre_program');
      } else if (registrationStatus === 'attended' || registrationStatus === 'completed') {
        surveysToRender = surveysToRender.filter(s => s.surveyType === 'post_program');
      }
    } else {
      return (
        <View style={styles.centered}>
          <Ionicons name="warning" size={48} color="#faad14" />
          <Text style={{ marginTop: 8, fontWeight: 'bold' }}>Không có khảo sát</Text>
          <Text>Chương trình này chưa có khảo sát nào được thiết lập.</Text>
        </View>
      );
    }
  }

  return (
    <View style={styles.surveysSection}>
      <Text style={styles.header}>Khảo sát chương trình</Text>
      <Text style={styles.subHeader}>Hoàn thành khảo sát để đánh giá hiệu quả chương trình</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginVertical: 12 }}>
        {surveysToRender.map((survey, idx) => {
          const surveyStatus = getSurveyStatus(survey);
          const isCompleted = surveyStatus.status === 'completed';
          const isInactive = survey.status && survey.status !== 'active';
          return (
            <View key={idx} style={[styles.surveyCard, isInactive && !isCompleted ? { opacity: 0.5 } : {}]}>
              <View style={styles.surveyHeader}>
                <Text style={[styles.surveyTypeBadge, { backgroundColor: getSurveyTypeColor(survey.surveyType) }]}>
                  {surveyTypeLabels[survey.surveyType]}
                </Text>
                <Text style={{ color: surveyStatus.color, fontWeight: 'bold', fontSize: 12 }}>{surveyStatus.text}</Text>
              </View>
              <Text style={styles.surveyTitle}>{survey.title}</Text>
              <Text style={styles.surveyDesc}>{survey.description}</Text>
              <Text style={styles.surveyTiming}>
                {survey.surveyType === 'pre_program'
                  ? 'Làm trước khi chương trình bắt đầu'
                  : 'Làm sau khi chương trình kết thúc'}
              </Text>
              {isInactive && !isCompleted && (
                <View style={styles.inactiveNote}>
                  <Ionicons name="warning" size={14} color="#faad14" />
                  <Text style={{ color: '#faad14', marginLeft: 4 }}>Survey này hiện không khả dụng</Text>
                </View>
              )}
              {isCompleted && surveyStatus.completedAt && (
                <View style={styles.completionInfo}>
                  <Ionicons name="checkmark-circle" size={14} color="#52c41a" />
                  <Text style={{ color: '#52c41a', marginLeft: 4 }}>
                    Hoàn thành: {new Date(surveyStatus.completedAt).toLocaleDateString('vi-VN')}
                  </Text>
                </View>
              )}
              <View style={styles.surveyActions}>
                {isCompleted ? (
                  <TouchableOpacity style={styles.resultBtn} onPress={() => handleViewResults(survey.id, surveyStatus.submissionId)}>
                    <Ionicons name="checkmark-circle" size={16} color="#52c41a" />
                    <Text style={{ color: '#52c41a', marginLeft: 4 }}>Xem kết quả</Text>
                  </TouchableOpacity>
                ) : surveyStatus.status === 'available' && !isInactive ? (
                  <TouchableOpacity style={styles.takeBtn} onPress={() => handleTakeSurvey(survey.id, survey.surveyType)}>
                    <Ionicons name="play" size={16} color="#fff" />
                    <Text style={{ color: '#fff', marginLeft: 4 }}>Làm khảo sát</Text>
                  </TouchableOpacity>
                ) : (
                  <View style={styles.disabledBtn}>
                    <Ionicons name="warning" size={16} color="#faad14" />
                    <Text style={{ color: '#faad14', marginLeft: 4 }}>{surveyStatus.text}</Text>
                  </View>
                )}
              </View>
            </View>
          );
        })}
      </ScrollView>
      <View style={styles.surveysInfo}>
        <Text style={styles.infoText}>{program.participantCount || 0} người đã đăng ký</Text>
        <Text style={styles.infoText}>{(program.surveys || []).length} khảo sát được thiết lập</Text>
        <Text style={styles.infoText}>{surveyCompletion.filter(s => s.isCompleted).length}/{(program.surveys || []).length} khảo sát đã hoàn thành</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  surveysSection: { backgroundColor: '#fff', borderRadius: 12, margin: 12, padding: 16, elevation: 2 },
  header: { fontWeight: 'bold', fontSize: 18, color: '#1890ff', marginBottom: 4 },
  subHeader: { fontSize: 13, color: '#666', marginBottom: 8 },
  surveyCard: { width: 260, backgroundColor: '#f7fafd', borderRadius: 10, padding: 14, marginRight: 12, elevation: 1 },
  surveyHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  surveyTypeBadge: { color: '#fff', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2, fontSize: 12, fontWeight: 'bold' },
  surveyTitle: { fontWeight: 'bold', fontSize: 15, color: '#222', marginBottom: 2 },
  surveyDesc: { fontSize: 13, color: '#444', marginBottom: 6 },
  surveyTiming: { fontSize: 12, color: '#888', marginBottom: 8 },
  surveyActions: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  takeBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1890ff', borderRadius: 6, paddingHorizontal: 12, paddingVertical: 8 },
  resultBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#e6f7ff', borderRadius: 6, paddingHorizontal: 12, paddingVertical: 8 },
  disabledBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fffbe6', borderRadius: 6, paddingHorizontal: 12, paddingVertical: 8 },
  inactiveNote: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  completionInfo: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  surveysInfo: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  infoText: { fontSize: 12, color: '#666' },
});

export default ProgramSurveys; 