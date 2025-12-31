import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const QuizSection = ({ 
  questions, 
  videoId, 
  onQuizComplete, 
  onRetryVideo 
}) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);
  const [score, setScore] = useState(0);
  const [fadeAnim] = useState(new Animated.Value(0));

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, []);

  const currentQuestion = questions[currentQuestionIndex];

  const handleAnswerSelect = (answerIndex) => {
    setSelectedAnswers({
      ...selectedAnswers,
      [currentQuestionIndex]: answerIndex,
    });
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      handleSubmitQuiz();
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleSubmitQuiz = () => {
    let correctAnswers = 0;
    questions.forEach((question, index) => {
      // Find the index of the correct answer in options
      const correctAnswerIndex = question.options.indexOf(question.correct);
      if (selectedAnswers[index] === correctAnswerIndex) {
        correctAnswers++;
      }
    });

    const calculatedScore = (correctAnswers / questions.length) * 100;
    setScore(calculatedScore);
    setShowResults(true);

    const passed = calculatedScore >= 70; // Require 70% to pass
    console.log(`📊 Quiz result: ${calculatedScore}% (${passed ? 'PASSED' : 'FAILED'})`);
    
    if (passed) {
      onQuizComplete && onQuizComplete(true);
    }
  };

  const handleRetry = () => {
    setSelectedAnswers({});
    setCurrentQuestionIndex(0);
    setShowResults(false);
    setScore(0);
  };

  const handleReplayVideo = () => {
    onRetryVideo && onRetryVideo();
  };

  useEffect(() => {
    console.log(`📝 Loaded ${questions?.length || 0} quiz questions`);
  }, [questions]);
  

  const renderQuestion = () => (
    <Animated.View style={[styles.questionContainer, { opacity: fadeAnim }]}>
      <View style={styles.questionHeader}>
        <Text style={styles.questionNumber}>
          Câu hỏi {currentQuestionIndex + 1}/{questions.length}
        </Text>
        <View style={styles.progressBar}>
          <View 
            style={[
              styles.progressFill, 
              { width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }
            ]} 
          />
        </View>
      </View>

      <Text style={styles.questionText}>{currentQuestion.question}</Text>

      <View style={styles.answersContainer}>
        {currentQuestion.options.map((option, index) => {
          const isSelected = selectedAnswers[currentQuestionIndex] === index;
          return (
            <TouchableOpacity
              key={index}
              style={[
                styles.answerOption,
                isSelected && styles.selectedAnswer,
              ]}
              onPress={() => handleAnswerSelect(index)}
            >
              <View style={[
                styles.radioButton,
                isSelected && styles.selectedRadio,
              ]}>
                {isSelected && <View style={styles.radioInner} />}
              </View>
              <Text style={[
                styles.answerText,
                isSelected && styles.selectedAnswerText,
              ]}>
                {option}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.navigationButtons}>
        <TouchableOpacity
          style={[
            styles.navButton,
            currentQuestionIndex === 0 && styles.disabledButton,
          ]}
          onPress={handlePreviousQuestion}
          disabled={currentQuestionIndex === 0}
        >
          <Ionicons name="chevron-back" size={20} color="#666" />
          <Text style={styles.navButtonText}>Trước</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.nextButton,
            selectedAnswers[currentQuestionIndex] === undefined && styles.disabledButton,
          ]}
          onPress={handleNextQuestion}
          disabled={selectedAnswers[currentQuestionIndex] === undefined}
        >
          <LinearGradient
            colors={['#5966c0', '#4655b9']}
            style={styles.nextButtonGradient}
          >
            <Text style={styles.nextButtonText}>
              {currentQuestionIndex === questions.length - 1 ? 'Hoàn thành' : 'Tiếp theo'}
            </Text>
            <Ionicons name="chevron-forward" size={20} color="#fff" />
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );

  const renderResults = () => {
    const passed = score >= 70;
    
    return (
      <View style={styles.resultsContainer}>
        <View style={[
          styles.scoreCard,
          { backgroundColor: passed ? '#E8F5E8' : '#FFEBEE' }
        ]}>
          <Ionicons
            name={passed ? "checkmark-circle" : "close-circle"}
            size={48}
            color={passed ? "#4CAF50" : "#F44336"}
          />
          <Text style={[
            styles.scoreText,
            { color: passed ? "#4CAF50" : "#F44336" }
          ]}>
            {score.toFixed(0)}%
          </Text>
          <Text style={styles.scoreLabel}>
            {passed ? 'Chúc mừng!' : 'Chưa đạt'}
          </Text>
          <Text style={styles.scoreDescription}>
            {passed 
              ? 'Bạn đã hoàn thành bài quiz thành công!'
              : 'Bạn cần đạt tối thiểu 70% để pass bài quiz.'
            }
          </Text>
        </View>

        <View style={styles.detailResults}>
          <Text style={styles.detailTitle}>Chi tiết kết quả:</Text>
          {questions.map((question, index) => {
            const userAnswer = selectedAnswers[index];
            const isCorrect = userAnswer === question.correctAnswer;
            
            return (
              <View key={index} style={styles.resultItem}>
                <View style={styles.resultHeader}>
                  <Ionicons
                    name={isCorrect ? "checkmark-circle" : "close-circle"}
                    size={20}
                    color={isCorrect ? "#4CAF50" : "#F44336"}
                  />
                  <Text style={styles.resultQuestionNumber}>Câu {index + 1}</Text>
                </View>
                <Text style={styles.resultQuestion} numberOfLines={2}>
                  {question.question}
                </Text>
                <Text style={[
                  styles.resultAnswer,
                  { color: isCorrect ? "#4CAF50" : "#F44336" }
                ]}>
                  Bạn chọn: {question.options[userAnswer]}
                </Text>
                {!isCorrect && (
                  <Text style={styles.correctAnswer}>
                  Đáp án đúng: {question.correctAnswer}
                </Text>
                
                )}
              </View>
            );
          })}
        </View>

        <View style={styles.actionButtons}>
          {!passed && (
            <TouchableOpacity style={styles.retryButton} onPress={handleRetry}>
              <Ionicons name="refresh" size={20} color="#4655b9" />
              <Text style={styles.retryButtonText}>Làm lại</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity style={styles.replayButton} onPress={handleReplayVideo}>
            <Ionicons name="play" size={20} color="#666" />
            <Text style={styles.replayButtonText}>Xem lại video</Text>
          </TouchableOpacity>

          {passed && (
            <View style={styles.passedMessage}>
              <Ionicons name="checkmark-circle" size={24} color="#4CAF50" />
              <Text style={styles.passedText}>
                Bạn đã hoàn thành bài quiz! Sẽ tự động chuyển sang video tiếp theo...
              </Text>
            </View>
          )}
        </View>
      </View>
    );
  };

  if (!questions || questions.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="document-text-outline" size={48} color="#ccc" />
        <Text style={styles.emptyText}>Không có câu hỏi nào</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.title}>Bài kiểm tra</Text>
        <Text style={styles.subtitle}>
          Hoàn thành bài quiz để tiếp tục học
        </Text>
      </View>

      {showResults ? renderResults() : renderQuestion()}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    padding: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
  },
  questionContainer: {
    backgroundColor: '#fff',
    margin: 20,
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  questionHeader: {
    marginBottom: 20,
  },
  questionNumber: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
  },
  progressBar: {
    height: 4,
    backgroundColor: '#e0e0e0',
    borderRadius: 2,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4655b9',
    borderRadius: 2,
  },
  questionText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    lineHeight: 26,
    marginBottom: 20,
  },
  answersContainer: {
    marginBottom: 30,
  },
  answerOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    marginBottom: 10,
  },
  selectedAnswer: {
    borderColor: '#4655b9',
    backgroundColor: '#f0f2ff',
  },
  radioButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#ccc',
    marginRight: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedRadio: {
    borderColor: '#4655b9',
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#4655b9',
  },
  answerText: {
    fontSize: 16,
    color: '#333',
    flex: 1,
  },
  selectedAnswerText: {
    color: '#4655b9',
    fontWeight: '500',
  },
  navigationButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  navButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
  },
  disabledButton: {
    opacity: 0.5,
  },
  navButtonText: {
    fontSize: 16,
    color: '#666',
    marginLeft: 5,
  },
  nextButton: {
    borderRadius: 8,
    overflow: 'hidden',
  },
  nextButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  nextButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginRight: 8,
  },
  resultsContainer: {
    padding: 20,
  },
  scoreCard: {
    alignItems: 'center',
    padding: 30,
    borderRadius: 12,
    marginBottom: 20,
  },
  scoreText: {
    fontSize: 48,
    fontWeight: 'bold',
    marginVertical: 10,
  },
  scoreLabel: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 5,
  },
  scoreDescription: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  detailResults: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
  },
  detailTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  resultItem: {
    marginBottom: 15,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  resultQuestionNumber: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginLeft: 8,
  },
  resultQuestion: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  resultAnswer: {
    fontSize: 14,
    fontWeight: '500',
  },
  correctAnswer: {
    fontSize: 14,
    color: '#4CAF50',
    marginTop: 3,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    flexWrap: 'wrap',
    gap: 10,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#4655b9',
  },
  retryButtonText: {
    color: '#4655b9',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  replayButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  replayButtonText: {
    color: '#666',
    fontSize: 16,
    marginLeft: 8,
  },
  continueButton: {
    borderRadius: 8,
    overflow: 'hidden',
    minWidth: 120,
  },
  continueButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    justifyContent: 'center',
  },
  continueButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginRight: 8,
  },
  passedMessage: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E8',
    padding: 15,
    borderRadius: 8,
    minWidth: 120,
  },
  passedText: {
    color: '#4CAF50',
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 10,
    flex: 1,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    marginTop: 10,
  },
});

export default QuizSection; 