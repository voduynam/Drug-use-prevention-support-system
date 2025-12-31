import React, { useEffect, useState, useContext } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, SafeAreaView } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { AuthContext } from '../contexts/AuthContext';
import surveyService from '../services/surveyService';
import HeaderBack from '../components/HeaderBack';
import { Ionicons } from '@expo/vector-icons';

const SurveyResultScreen = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { surveyId, submissionId, programId } = route.params || {};
  const { isAuthenticated } = useContext(AuthContext);

  const [loading, setLoading] = useState(true);
  const [submissionDetail, setSubmissionDetail] = useState(null);

  useEffect(() => {
    if (isAuthenticated && submissionId && surveyId) {
      fetchSubmissionDetail();
    }
  }, [isAuthenticated, submissionId, surveyId]);

  const fetchSubmissionDetail = async () => {
    try {
      setLoading(true);
      // Gọi API lấy chi tiết kết quả khảo sát chương trình
      const response = await surveyService.getSurveyResults(surveyId, submissionId);
      if (response.success) {
        setSubmissionDetail(response.data);
      } else {
        alert('Không thể tải chi tiết kết quả khảo sát');
        navigation.goBack();
      }
    } catch (error) {
      alert('Có lỗi khi tải chi tiết kết quả khảo sát');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const formatDateTime = dateString => {
    if (!dateString) return 'Chưa có';
    return new Date(dateString).toLocaleString('vi-VN');
  };

  const getSurveyTypeLabel = surveyType => {
    const labels = {
      pre_program: 'Trước chương trình',
      post_program: 'Sau chương trình',
    };
    return labels[surveyType] || surveyType;
  };

  const getSurveyTypeColor = surveyType => {
    return surveyType === 'pre_program' ? '#1890ff' : '#52c41a';
  };

  const getQuestionTypeLabel = questionType => {
    const labels = {
      multiple_choice: 'Câu hỏi trắc nghiệm',
      text: 'Câu hỏi tự luận',
      rating: 'Câu hỏi đánh giá',
      yes_no: 'Câu hỏi Có/Không',
      single_choice: 'Câu hỏi chọn 1 đáp án',
    };
    return labels[questionType] || questionType;
  };

  const renderAnswer = (question, userAnswer) => {
    if (!userAnswer) return <Text style={styles.noAnswer}>Chưa trả lời</Text>;
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    switch (question.type) {
      case 'multiple_choice': {
        let selectedIndexes = [];
        if (Array.isArray(userAnswer.selectedOptionIndex)) {
          selectedIndexes = userAnswer.selectedOptionIndex;
        } else if (typeof userAnswer.selectedOptionIndex === 'number') {
          selectedIndexes = [userAnswer.selectedOptionIndex];
        } else if (userAnswer.optionText && question.options) {
          selectedIndexes = question.options
            .map((opt, idx) => (opt.text === userAnswer.optionText ? idx : -1))
            .filter(idx => idx !== -1);
        }
        if (
          !selectedIndexes.length &&
          userAnswer.optionText &&
          question.options
        ) {
          selectedIndexes = question.options
            .map((opt, idx) => (opt.text === userAnswer.optionText ? idx : -1))
            .filter(idx => idx !== -1);
        }
        return (
          <View style={styles.answerOption}>
            {selectedIndexes.length > 0 ? (
              selectedIndexes.map(idx => (
                <View key={idx} style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Text style={{ fontWeight: 'bold' }}>{alphabet[idx]}. </Text>
                  <Text>{question.options[idx]?.text}</Text>
                </View>
              ))
            ) : (
              <Text>{userAnswer.optionText || 'Đã chọn'}</Text>
            )}
          </View>
        );
      }
      case 'single_choice': {
        let selectedIndex = -1;
        if (typeof userAnswer.selectedOptionIndex === 'number') {
          selectedIndex = userAnswer.selectedOptionIndex;
        } else if (userAnswer.optionText && question.options) {
          selectedIndex = question.options.findIndex(
            opt => opt.text === userAnswer.optionText
          );
        }
        return (
          <View style={styles.answerOption}>
            {selectedIndex >= 0 ? (
              <>
                <Text style={{ fontWeight: 'bold' }}>{alphabet[selectedIndex]}. </Text>
                <Text>{question.options[selectedIndex]?.text}</Text>
              </>
            ) : (
              <Text>{userAnswer.optionText || 'Đã chọn'}</Text>
            )}
          </View>
        );
      }
      case 'text':
        return (
          <View style={styles.answerText}>
            <Text>{userAnswer.textAnswer || 'Không có nội dung'}</Text>
          </View>
        );
      default:
        if (userAnswer.optionText) return <Text>{userAnswer.optionText}</Text>;
        if (userAnswer.textAnswer) return <Text>{userAnswer.textAnswer}</Text>;
        return <Text>Không có dữ liệu</Text>;
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#f6f8fa' }}>
        <HeaderBack title="Kết quả khảo sát" onBack={() => navigation.goBack()} />
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#1890ff" />
          <Text style={{ marginTop: 12 }}>Đang tải chi tiết kết quả khảo sát...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!submissionDetail) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#f6f8fa' }}>
        <HeaderBack title="Kết quả khảo sát" onBack={() => navigation.goBack()} />
        <View style={styles.centered}>
          <Ionicons name="warning" size={48} color="#ff9800" />
          <Text style={{ fontWeight: 'bold', marginTop: 8 }}>Không tìm thấy kết quả khảo sát</Text>
          <Text onPress={() => navigation.goBack()} style={{ color: '#1890ff', marginTop: 12 }}>Quay lại</Text>
        </View>
      </SafeAreaView>
    );
  }

  const { submission, survey, questions, summary, programInfo } = submissionDetail;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f6f8fa' }}>
      <HeaderBack title="Kết quả khảo sát" onBack={() => navigation.goBack()} />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16 }}>
        {/* Header */}
        <Text style={styles.title}>Kết quả khảo sát chương trình</Text>
        <Text style={styles.subTitle}>Xem lại toàn bộ câu trả lời và đánh giá</Text>

        {/* Program Information */}
        {programInfo && (
          <View style={styles.infoSection}>
            <Text style={styles.sectionHeader}>Thông tin chương trình</Text>
            <Text style={styles.programTitle}>{programInfo.title}</Text>
            <Text style={styles.programDesc}>{programInfo.description}</Text>
            <Text style={styles.programMeta}>Loại: {programInfo.programType} | Địa điểm: {programInfo.location}</Text>
          </View>
        )}

        {/* Survey Information */}
        <View style={styles.infoSection}>
          <Text style={styles.sectionHeader}>Khảo sát: {survey.title}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
            <Text style={[styles.surveyTypeBadge, { backgroundColor: getSurveyTypeColor(survey.type) }]}>
              {getSurveyTypeLabel(survey.type)}
            </Text>
            <Text style={styles.surveyCategory}>  Khảo sát chương trình</Text>
          </View>
          <View style={styles.surveyStatsRow}>
            <View style={styles.statCard}>
              <Ionicons name="calendar" size={20} color="#1890ff" />
              <Text style={styles.statNumber}>{formatDateTime(submission.completedAt)}</Text>
              <Text style={styles.statLabel}>Hoàn thành</Text>
            </View>
          </View>
        </View>

        {/* Survey Summary */}
        <View style={styles.infoSection}>
          <Text style={styles.sectionHeader}>Tóm tắt khảo sát</Text>
          <View style={styles.summaryStatsRow}>
            <Text style={styles.summaryItem}>Tổng số câu hỏi: {summary.totalQuestions}</Text>
            <Text style={styles.summaryItem}>Số câu đã trả lời: {summary.answeredQuestions}</Text>
            <Text style={styles.summaryItem}>Tỷ lệ hoàn thành: {summary.totalQuestions > 0 ? Math.round((summary.answeredQuestions / summary.totalQuestions) * 100) : 0}%</Text>
          </View>
        </View>

        {/* Detailed Questions and Answers */}
        <View style={styles.infoSection}>
          <Text style={styles.sectionHeader}>Chi tiết câu hỏi và câu trả lời</Text>
          {questions.map((question, index) => (
            <View key={question._id || index} style={styles.questionCard}>
              <View style={styles.questionHeader}>
                <Text style={styles.questionNumber}>Câu {index + 1}</Text>
                <Text style={styles.questionType}>{getQuestionTypeLabel(question.type)}</Text>
              </View>
              <Text style={styles.questionText}>{question.text}</Text>
              {question.description ? (
                <Text style={styles.questionDesc}>{question.description}</Text>
              ) : null}
              {question.options && question.options.length > 0 && (
                <View style={styles.optionsList}>
                  {question.options.map((option, optionIndex) => (
                    <View key={optionIndex} style={styles.optionItem}>
                      <Text style={styles.optionLabel}>{String.fromCharCode(65 + optionIndex)}. </Text>
                      <Text style={styles.optionText}>{option.text}</Text>
                      {typeof option.score !== 'undefined' && (
                        <Text style={styles.optionScore}> ({option.score} điểm)</Text>
                      )}
                    </View>
                  ))}
                </View>
              )}
              <View style={styles.userAnswer}>
                <Text style={styles.answerLabel}>Câu trả lời của bạn:</Text>
                {renderAnswer(question, question.userAnswer)}
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  centered: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center', 
    backgroundColor: '#fff', 
    padding: 24 
  },
  title: { 
    fontSize: 20, 
    fontWeight: 'bold', 
    color: '#1890ff', 
    marginBottom: 4 
  },
  subTitle: { 
    fontSize: 14, 
    color: '#444', 
    marginBottom: 12 
  },
  infoSection: { 
    backgroundColor: '#fff', 
    borderRadius: 10, 
    padding: 14, 
    marginBottom: 16, 
    elevation: 1 
  },
  sectionHeader: { 
    fontWeight: 'bold', 
    fontSize: 15, 
    color: '#1890ff', 
    marginBottom: 6 
  },
  programTitle: { 
    fontWeight: 'bold', 
    fontSize: 15, 
    color: '#222', 
    marginBottom: 2 
  },
  programDesc: { 
    fontSize: 13, 
    color: '#444', 
    marginBottom: 2 
  },
  programMeta: { 
    fontSize: 12, 
    color: '#888', 
    marginBottom: 2 
  },
  surveyTypeBadge: { 
    color: '#fff', 
    borderRadius: 8, 
    paddingHorizontal: 8, 
    paddingVertical: 2, 
    fontSize: 12, 
    fontWeight: 'bold' 
  },
  surveyCategory: { 
    fontSize: 12, 
    color: '#666' 
  },
  surveyStatsRow: { 
    flexDirection: 'row', 
    marginTop: 8 
  },
  statCard: { 
    flex: 1, 
    alignItems: 'center', 
    padding: 8, 
    backgroundColor: '#f7fafd', 
    borderRadius: 8, 
    marginRight: 8 
  },
  statNumber: { 
    fontWeight: 'bold', 
    fontSize: 16, 
    color: '#222' 
  },
  statLabel: { 
    fontSize: 12, 
    color: '#888' 
  },
  summaryStatsRow: { 
    flexDirection: 'column', 
    gap: 2, 
    marginTop: 4 
  },
  summaryItem: { 
    fontSize: 13, 
    color: '#444' 
  },
  questionCard: { 
    backgroundColor: '#f9f9f9', 
    borderRadius: 8, 
    padding: 12, 
    marginBottom: 12, 
    elevation: 1 
  },
  questionHeader: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    marginBottom: 4 
  },
  questionNumber: { 
    fontWeight: 'bold', 
    color: '#1890ff' 
  },
  questionType: { 
    fontSize: 12, 
    color: '#666' 
  },
  questionText: { 
    fontWeight: 'bold', 
    fontSize: 14, 
    color: '#222', 
    marginBottom: 2 
  },
  questionDesc: { 
    fontSize: 12, 
    color: '#888', 
    marginBottom: 2 
  },
  optionsList: { 
    marginBottom: 4 
  },
  optionItem: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    marginBottom: 2 
  },
  optionLabel: { 
    fontWeight: 'bold', 
    color: '#444' 
  },
  optionText: { 
    color: '#444' 
  },
  optionScore: { 
    color: '#52c41a', 
    fontSize: 11 
  },
  userAnswer: { 
    marginTop: 4, 
    backgroundColor: '#e6f7ff', 
    borderRadius: 6, 
    padding: 8 
  },
  answerLabel: { 
    fontWeight: 'bold', 
    color: '#1890ff', 
    marginBottom: 2 
  },
  answerOption: { 
    flexDirection: 'column', 
    gap: 2 
  },
  answerText: { 
    fontSize: 13, 
    color: '#444' 
  },
  noAnswer: { 
    color: '#888', 
    fontStyle: 'italic' 
  },
});

export default SurveyResultScreen; 