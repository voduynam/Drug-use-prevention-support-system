import React, { useEffect, useState, useContext } from 'react';
import { View, Text, ActivityIndicator, StyleSheet, TouchableOpacity, ScrollView, TextInput, Alert, SafeAreaView } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { AuthContext } from '../contexts/AuthContext';
import axiosInstance from '../utils/axiosInstance';
import surveyService from '../services/surveyService';
import HeaderBack from '../components/HeaderBack';

const SurveyDetailScreen = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { surveyId, programId, surveyType, isProgramSurvey } = route.params || {};
  const { user } = useContext(AuthContext);

  const [survey, setSurvey] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [validationErrors, setValidationErrors] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});

  useEffect(() => {
    const loadSurvey = async () => {
      try {
        setLoading(true);
        const response = await surveyService.getSurveyDetails(surveyId);
        if (response.success) {
          setSurvey(response.data);
        } else {
          setError(response.message || 'Không thể tải khảo sát');
        }
      } catch (err) {
        setError('Lỗi khi tải khảo sát');
      } finally {
        setLoading(false);
      }
    };
    if (surveyId) loadSurvey();
    else {
      setError('ID khảo sát không hợp lệ');
      setLoading(false);
    }
  }, [surveyId]);

  const handleSingleChange = (qid, optionId, optionText) => {
    setAnswers(prev => ({
      ...prev,
      [qid]: { option_id: optionId, option_text: optionText },
    }));
    if (validationErrors.length > 0) setValidationErrors([]);
  };
  
  const handleMultipleChange = (qid, optionId, optionText) => {
    setAnswers(prev => {
      const currentAnswers = prev[qid] || [];
      const existingIndex = currentAnswers.findIndex(ans => ans.option_id === optionId);
      if (existingIndex >= 0) {
        return { ...prev, [qid]: currentAnswers.filter(ans => ans.option_id !== optionId) };
      } else {
        return { ...prev, [qid]: [...currentAnswers, { option_id: optionId, option_text: optionText }] };
      }
    });
    if (validationErrors.length > 0) setValidationErrors([]);
  };
  
  const handleTextChange = (qid, textValue) => {
    setAnswers(prev => ({ ...prev, [qid]: { text_answer: textValue } }));
    if (validationErrors.length > 0) setValidationErrors([]);
  };

  const validateAllRequiredQuestions = () => {
    const unansweredRequired = [];
    (survey.questions || []).forEach((question, index) => {
      if (question.isRequired) {
        const hasAnswer =
          question.questionType === 'single_choice'
            ? !!answers[question._id]
            : question.questionType === 'multiple_choice'
              ? Array.isArray(answers[question._id]) && answers[question._id].length > 0
              : question.questionType === 'text'
                ? !!answers[question._id]?.text_answer?.trim()
                : false;
        if (!hasAnswer) {
          unansweredRequired.push({
            questionNumber: index + 1,
            questionText: question.questionText,
          });
        }
      }
    });
    return unansweredRequired;
  };

  const formatAnswersForSubmission = (answers, questions) => {
    return surveyService.formatAnswersForSubmission(answers, questions);
  };

  const handleSubmit = async () => {
    try {
      setSubmitting(true);
      const unansweredRequired = validateAllRequiredQuestions();
      if (unansweredRequired.length > 0) {
        setValidationErrors(unansweredRequired);
        setSubmitting(false);
        return;
      }
      setValidationErrors([]);
      const formattedAnswers = formatAnswersForSubmission(answers, survey.questions);
      
      let response;
      if (isProgramSurvey && programId && surveyType) {
        // Program survey
        let participantInfo = {};
        if (user) {
          const genderMap = { 'Nam': 'male', 'Nữ': 'female', 'Khác': 'other' };
          participantInfo = {
            userId: user._id,
            name: user.name,
            email: user.email,
            ageGroup: user.ageGroup,
            gender: genderMap[user.gender] || 'other',
          };
        }
        response = await surveyService.submitProgramSurvey(
          surveyId,
          formattedAnswers,
          participantInfo,
          programId,
          surveyType
        );
      } else {
        // General survey
        response = await surveyService.submitSurvey(surveyId, formattedAnswers);
      }
      
      if (response.success) {
        if (isProgramSurvey) {
          Alert.alert('Thành công', 'Hoàn thành khảo sát thành công!', [
            { text: 'OK', onPress: () => navigation.goBack() },
          ]);
        } else {
          const riskLevel = response.data?.summary?.riskLevel || response.data?.riskAssessment?.results?.riskLevel;
          if (!riskLevel) {
            Alert.alert('Lỗi', 'Không xác định được mức độ nguy cơ từ kết quả khảo sát.');
            return;
          }
          const riskScore = response.data?.summary?.totalScore || response.data?.riskAssessment?.results?.totalScore;
          if (!riskScore) {
            Alert.alert('Lỗi', 'Không xác định được điểm số từ kết quả khảo sát.');
            return;
          }
          const surveyType = survey.type;
          const participantInfo = response.data?.submission?.participantInfo || survey.participantInfo || {};          
          const recommendations = await surveyService.getComprehensiveRecommendations({
            riskLevel,
            score: riskScore,
            surveyType,
            participantInfo,
          });
          
          console.log('Recommendations response:', recommendations);
          
          if (!recommendations.success) {
            console.log('Failed to get recommendations:', recommendations.message);
            // Still navigate to recommendation screen with empty data
            console.log('Navigating to SurveyRecommendation with empty data');
            navigation.replace('SurveyRecommendation', {
              result: response.data.summary || response.data.riskAssessment?.results || {},
              surveyTitle: survey.title,
              recommendations: { recommendations: {} },
            });
          } else {
            console.log('Successfully got recommendations, navigating to SurveyRecommendation');
            console.log('Recommendations data structure:', JSON.stringify(recommendations.data, null, 2));
            console.log('Navigation params:', {
              result: response.data.summary || response.data.riskAssessment?.results || {},
              surveyTitle: survey.title,
              recommendations: recommendations.data || { recommendations: {} },
            });
            navigation.replace('SurveyRecommendation', {
              result: response.data.summary || response.data.riskAssessment?.results || {},
              surveyTitle: survey.title,
              recommendations: recommendations.data || { recommendations: {} },
            });
          }
        }
      } else {
        Alert.alert('Lỗi', response.message || 'Lỗi khi nộp bài khảo sát');
      }
    } catch (err) {
      console.log('Submit error:', err.response?.data || err.message);
      Alert.alert('Lỗi', err.response?.data?.message || 'Lỗi khi nộp bài khảo sát');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f6f8fa' }}>
      <HeaderBack title="Khảo sát" onBack={() => navigation.goBack()} />
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#1890ff" />
      </View>
    </SafeAreaView>
  );
  
  if (error) return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f6f8fa' }}>
      <HeaderBack title="Khảo sát" onBack={() => navigation.goBack()} />
      <View style={styles.center}>
        <Text>{error}</Text>
      </View>
    </SafeAreaView>
  );
  
  if (!survey) return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f6f8fa' }}>
      <HeaderBack title="Khảo sát" onBack={() => navigation.goBack()} />
      <View style={styles.center}>
        <Text>Không tìm thấy khảo sát</Text>
      </View>
    </SafeAreaView>
  );

  const q = survey.questions[currentQuestion];
  const hasAnswer =
    q.questionType === 'single_choice'
      ? !!answers[q._id]
      : q.questionType === 'multiple_choice'
        ? Array.isArray(answers[q._id]) && answers[q._id].length > 0
        : q.questionType === 'text'
          ? !!answers[q._id]?.text_answer?.trim()
          : false;
  const isAnswered = q.isRequired ? hasAnswer : true;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f6f8fa' }}>
      <HeaderBack title={survey.title} onBack={() => navigation.goBack()} />
      <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
        <Text style={styles.desc}>{survey.description}</Text>
        <View style={styles.progressBarWrap}>
          <View style={[styles.progressBar, { width: `${((currentQuestion + 1) / survey.questions.length) * 100}%` }]} />
        </View>
        <Text style={styles.progressText}>Câu {currentQuestion + 1} / {survey.questions.length}</Text>
        <View style={styles.questionBox}>
          <Text style={styles.question}>
            {q.questionText}
            {q.isRequired && <Text style={{ color: 'red' }}> *</Text>}
            {!q.isRequired && <Text style={{ color: '#666', fontSize: 14 }}> (Tùy chọn)</Text>}
          </Text>
          {q.questionType === 'single_choice' && q.options && (
            q.options.map(opt => (
              <TouchableOpacity
                key={opt._id}
                style={[styles.optionBtn, answers[q._id]?.option_id === opt._id && styles.optionBtnSelected]}
                onPress={() => handleSingleChange(q._id, opt._id, opt.optionText)}
                disabled={submitting}
              >
                <View style={styles.radioOuter}>
                  {answers[q._id]?.option_id === opt._id && <View style={styles.radioInner} />}
                </View>
                <Text style={styles.optionText}>{opt.optionText}</Text>
              </TouchableOpacity>
            ))
          )}
          {q.questionType === 'multiple_choice' && q.options && (
            q.options.map(opt => (
              <TouchableOpacity
                key={opt._id}
                style={[styles.optionBtn, (answers[q._id] || []).some(ans => ans.option_id === opt._id) && styles.optionBtnSelected]}
                onPress={() => handleMultipleChange(q._id, opt._id, opt.optionText)}
                disabled={submitting}
              >
                <View style={styles.checkboxOuter}>
                  {(answers[q._id] || []).some(ans => ans.option_id === opt._id) && <View style={styles.checkboxInner} />}
                </View>
                <Text style={styles.optionText}>{opt.optionText}</Text>
              </TouchableOpacity>
            ))
          )}
          {q.questionType === 'text' && (
            <TextInput
              style={styles.input}
              placeholder="Nhập câu trả lời..."
              value={answers[q._id]?.text_answer || ''}
              onChangeText={v => handleTextChange(q._id, v)}
              editable={!submitting}
              multiline
            />
          )}
        </View>
        {validationErrors.length > 0 && (
          <View style={styles.errorBox}>
            <Text style={{ color: 'red', fontWeight: 'bold' }}>Vui lòng trả lời tất cả các câu hỏi bắt buộc!</Text>
          </View>
        )}
        <View style={styles.navigationBtns}>
          <TouchableOpacity
            style={[styles.navBtn, currentQuestion === 0 && { backgroundColor: '#ccc' }]}
            onPress={() => setCurrentQuestion(prev => Math.max(0, prev - 1))}
            disabled={currentQuestion === 0 || submitting}
          >
            <Text style={styles.navBtnText}>Trước</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.navBtn, (!isAnswered || submitting) && { backgroundColor: '#ccc' }]}
            onPress={() => {
              if (currentQuestion < survey.questions.length - 1) {
                setCurrentQuestion(prev => prev + 1);
                if (validationErrors.length > 0) setValidationErrors([]);
              } else {
                handleSubmit();
              }
            }}
            disabled={!isAnswered || submitting}
          >
            <Text style={styles.navBtnText}>{submitting ? 'Đang nộp...' : (currentQuestion === survey.questions.length - 1 ? 'Nộp bài' : 'Tiếp')}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f6f8fa', padding: 16 },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 6, color: '#222', letterSpacing: 0.5 },
  desc: { fontSize: 15, color: '#666', marginBottom: 18 },
  progressBarWrap: { height: 8, backgroundColor: '#e0e0e0', borderRadius: 4, marginBottom: 8 },
  progressBar: { height: 8, backgroundColor: '#1890ff', borderRadius: 4 },
  progressText: { fontSize: 13, color: '#888', marginBottom: 8 },
  questionBox: { backgroundColor: '#fff', borderRadius: 12, padding: 14, marginBottom: 16, elevation: 2, borderWidth: 1, borderColor: '#e0e0e0' },
  question: { fontSize: 16, fontWeight: '500', color: '#222', marginBottom: 8 },
  input: { borderWidth: 1, borderColor: '#bdbdbd', borderRadius: 7, padding: 10, fontSize: 15, backgroundColor: '#fafafa', marginTop: 6 },
  optionBtn: { flexDirection: 'row', alignItems: 'center', paddingVertical: 11, paddingHorizontal: 10, borderRadius: 7, marginBottom: 7, backgroundColor: '#f8f8f8', borderWidth: 1, borderColor: '#e0e0e0' },
  optionBtnSelected: { backgroundColor: '#e8f5e9', borderColor: '#4CAF50' },
  optionText: { fontSize: 15, color: '#222', marginLeft: 10 },
  radioOuter: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: '#4CAF50', alignItems: 'center', justifyContent: 'center' },
  radioInner: { width: 12, height: 12, borderRadius: 6, backgroundColor: '#4CAF50' },
  checkboxOuter: { width: 22, height: 22, borderRadius: 5, borderWidth: 2, borderColor: '#4CAF50', alignItems: 'center', justifyContent: 'center' },
  checkboxInner: { width: 14, height: 14, borderRadius: 3, backgroundColor: '#4CAF50' },
  errorBox: { backgroundColor: '#fff0f0', borderRadius: 8, padding: 10, marginBottom: 8 },
  navigationBtns: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  navBtn: { backgroundColor: '#1890ff', borderRadius: 8, paddingHorizontal: 24, paddingVertical: 12 },
  navBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});

export default SurveyDetailScreen; 