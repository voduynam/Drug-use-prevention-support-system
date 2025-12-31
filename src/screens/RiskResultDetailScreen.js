import React, { useEffect, useState, useContext } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, SafeAreaView } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { AuthContext } from '../contexts/AuthContext';
import surveyService from '../services/surveyService';
import { Ionicons } from '@expo/vector-icons';
import HeaderBack from '../components/HeaderBack';

const RiskResultDetailScreen = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { surveyId, submissionId, surveyData } = route.params || {};
  const { isAuthenticated } = useContext(AuthContext);

  const [loading, setLoading] = useState(true);
  const [answerDetails, setAnswerDetails] = useState(null);
  const [surveyInfo, setSurveyInfo] = useState(surveyData || null);

  useEffect(() => {
    if (isAuthenticated && submissionId && surveyId) {
      fetchSubmissionDetail();
    }
  }, [isAuthenticated, submissionId, surveyId]);

  const fetchSubmissionDetail = async () => {
    try {
      setLoading(true);
      // Gọi API lấy chi tiết kết quả đánh giá nguy cơ
      const response = await surveyService.getSurveyResults(surveyId, submissionId);
      if (response.success) {
        setAnswerDetails(response.data);
        if (!surveyInfo && response.data.riskAssessment) {
          const assessment = response.data.riskAssessment;
          setSurveyInfo({
            id: assessment._id,
            surveyId: assessment.surveyId?._id,
            surveyTitle: response.data.surveyTitle || assessment.surveyId?.title || 'Khảo sát đánh giá nguy cơ',
            assessmentType: assessment.assessmentType,
            riskLevel: assessment.results?.riskLevel,
            riskPercentage: assessment.results?.riskPercentage,
            riskCategory: assessment.results?.riskCategory,
            totalScore: assessment.results?.totalScore,
            maxScore: assessment.results?.maxScore,
            completedAt: assessment.completedAt,
            participantInfo: assessment.participantInfo,
          });
        }
      } else {
        alert('Không thể tải chi tiết đánh giá nguy cơ');
        navigation.goBack();
      }
    } catch (error) {
      alert('Có lỗi khi tải chi tiết đánh giá nguy cơ');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const formatDateTime = dateString => {
    if (!dateString) return 'Chưa có';
    return new Date(dateString).toLocaleString('vi-VN');
  };

  const getRiskLevelText = (riskLevel) => {
    return surveyService.getRiskLevelText(riskLevel);
  };

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#f6f8fa' }}>
        <HeaderBack title="Chi tiết đánh giá nguy cơ" onBack={() => navigation.goBack()} />
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#1890ff" />
          <Text style={{ marginTop: 12 }}>Đang tải chi tiết đánh giá nguy cơ...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!surveyInfo) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#f6f8fa' }}>
        <HeaderBack title="Chi tiết đánh giá nguy cơ" onBack={() => navigation.goBack()} />
        <View style={styles.centered}>
          <Ionicons name="alert-circle-outline" size={48} color="#ff9800" />
          <Text style={{ fontWeight: 'bold', marginTop: 8 }}>Không tìm thấy kết quả đánh giá nguy cơ</Text>
          <Text onPress={() => navigation.goBack()} style={{ color: '#1890ff', marginTop: 12 }}>Quay lại</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f6f8fa' }}>
      <HeaderBack title="Chi tiết đánh giá nguy cơ" onBack={() => navigation.goBack()} />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16 }}>
        {/* Header */}
        <Text style={styles.title}>Chi tiết đánh giá nguy cơ</Text>
        <Text style={styles.subTitle}>Xem lại toàn bộ câu trả lời và đánh giá nguy cơ</Text>

        {/* Survey Information */}
        <View style={styles.infoSection}>
          <Text style={styles.sectionHeader}>Thông tin đánh giá</Text>
          <Text style={styles.programTitle}>{surveyInfo.surveyTitle || 'Khảo sát đánh giá nguy cơ'}</Text>
          <Text style={styles.programMeta}>Loại: {surveyInfo.assessmentType || 'Đánh giá nguy cơ'}</Text>
          <Text style={styles.programMeta}>Hoàn thành: {formatDateTime(surveyInfo.completedAt)}</Text>
          {surveyInfo.totalScore !== undefined && surveyInfo.maxScore !== undefined && (
            <Text style={styles.programMeta}>Điểm: {surveyInfo.totalScore}/{surveyInfo.maxScore}</Text>
          )}
          {surveyInfo.riskPercentage !== undefined && (
            <Text style={styles.programMeta}>Tỷ lệ nguy cơ: {Math.round(surveyInfo.riskPercentage)}%</Text>
          )}
          <Text style={styles.programMeta}>Kết quả: {getRiskLevelText(surveyInfo.riskLevel)}</Text>
          {surveyInfo.riskCategory && (
            <Text style={styles.programMeta}>Phân loại: {surveyInfo.riskCategory}</Text>
          )}
        </View>

        {/* Participant Information */}
        {surveyInfo.participantInfo && (
          <View style={styles.infoSection}>
            <Text style={styles.sectionHeader}>Thông tin người tham gia</Text>
            <Text>Nhóm tuổi: {surveyInfo.participantInfo.ageGroup}</Text>
            <Text>Giới tính: {surveyInfo.participantInfo.gender}</Text>
          </View>
        )}

        {/* Detailed Answers */}
        {answerDetails?.answers && answerDetails.answers.length > 0 ? (
          <View style={styles.infoSection}>
            <Text style={styles.sectionHeader}>Chi tiết câu trả lời ({answerDetails.answers.length} câu)</Text>
            {answerDetails.answers.map((answer, idx) => (
              <View key={answer._id || idx} style={styles.answerItem}>
                <Text style={styles.questionText}>Câu {idx + 1}: {answer.questionId?.questionText || 'Câu hỏi không có sẵn'}</Text>
                {answer.textAnswer ? (
                  <View style={styles.textAnswerBox}>
                    <Text style={styles.textAnswerLabel}>Câu trả lời của bạn:</Text>
                    <Text style={styles.textAnswerContent}>{answer.textAnswer}</Text>
                  </View>
                ) : (
                  <View style={styles.optionsBox}>
                    {answer.allOptions && answer.allOptions.length > 0 ? (
                      answer.allOptions.map((option, optionIdx) => (
                        <View key={option._id || optionIdx} style={[styles.optionItem, optionIdx === answer.selectedOptionIndex && styles.selectedOption]}> 
                          <Text style={styles.optionText}>{option.optionText} ({option.score} điểm)</Text>
                          {optionIdx === answer.selectedOptionIndex && (
                            <Text style={styles.selectedLabel}>Câu trả lời của bạn</Text>
                          )}
                        </View>
                      ))
                    ) : (
                      <View style={styles.optionItem}>
                        <Text style={styles.optionText}>{answer.selectedOption?.optionText || 'Lựa chọn không có sẵn'}{answer.selectedOption?.score !== undefined ? ` (${answer.selectedOption.score} điểm)` : ''}</Text>
                      </View>
                    )}
                  </View>
                )}
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.infoSection}>
            <Text style={styles.sectionHeader}>Chi tiết câu trả lời</Text>
            <Text>Không tìm thấy câu trả lời chi tiết cho đánh giá nguy cơ này.</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 22, fontWeight: 'bold', color: '#222', marginBottom: 6 },
  subTitle: { fontSize: 15, color: '#444', marginBottom: 12 },
  infoSection: { backgroundColor: '#fff', borderRadius: 12, padding: 14, marginBottom: 12 },
  sectionHeader: { fontWeight: 'bold', fontSize: 15, marginBottom: 6, color: '#1890ff' },
  programTitle: { fontSize: 17, fontWeight: 'bold', color: '#333', marginBottom: 4 },
  programMeta: { fontSize: 14, color: '#555', marginBottom: 2 },
  answerItem: { marginBottom: 12, padding: 10, backgroundColor: '#f8fafc', borderRadius: 8 },
  questionText: { fontWeight: 'bold', color: '#333', marginBottom: 4 },
  textAnswerBox: { marginTop: 4, marginBottom: 4 },
  textAnswerLabel: { color: '#666', fontSize: 13 },
  textAnswerContent: { color: '#222', fontSize: 15, marginTop: 2 },
  optionsBox: { marginTop: 4 },
  optionItem: { padding: 6, borderRadius: 6, backgroundColor: '#e6f7ff', marginBottom: 4 },
  selectedOption: { backgroundColor: '#c5cae9' },
  optionText: { color: '#333' },
  selectedLabel: { color: '#1890ff', fontWeight: 'bold', fontSize: 13 },
});

export default RiskResultDetailScreen; 