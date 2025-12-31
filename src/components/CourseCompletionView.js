import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import CourseRating from './CourseRating';

const { width } = Dimensions.get('window');

const CourseCompletionView = ({ 
  course, 
  overallProgress,
  onRetakeCourse,
  onViewCertificate,
  onNavigateBack 
}) => {
  const [showRating, setShowRating] = useState(false);

  const handleViewCertificate = () => {
    Alert.alert(
      'Chứng chỉ',
      'Chứng chỉ của bạn đang được xử lý. Vui lòng kiểm tra trong mục "Chứng chỉ của tôi".',
      [
        { text: 'OK', onPress: () => onViewCertificate && onViewCertificate() }
      ]
    );
  };

  const handleRetake = () => {
    Alert.alert(
      'Học lại khóa học',
      'Bạn có muốn học lại khóa học này từ đầu không?',
      [
        { text: 'Hủy', style: 'cancel' },
        { text: 'Học lại', onPress: () => onRetakeCourse && onRetakeCourse() }
      ]
    );
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Completion Banner */}
      <LinearGradient
        colors={['#4655b9', '#7b68ee']}
        style={styles.completionBanner}
      >
        <View style={styles.achievementIcon}>
          <Ionicons name="trophy" size={60} color="#FFD700" />
        </View>
        <Text style={styles.congratsTitle}>🎉 Chúc mừng!</Text>
        <Text style={styles.congratsSubtitle}>
          Bạn đã hoàn thành khóa học
        </Text>
        <Text style={styles.courseTitle} numberOfLines={2}>
          {course?.title}
        </Text>
        
        <View style={styles.progressContainer}>
          <Text style={styles.progressText}>Tiến độ hoàn thành</Text>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${overallProgress}%` }]} />
          </View>
          <Text style={styles.progressPercent}>{overallProgress}%</Text>
        </View>
      </LinearGradient>

      {/* Action Buttons */}
      <View style={styles.actionsContainer}>
        <TouchableOpacity 
          style={[styles.actionButton, styles.primaryButton]}
          onPress={handleViewCertificate}
        >
          <Ionicons name="medal-outline" size={24} color="white" />
          <Text style={styles.actionButtonText}>Xem chứng chỉ</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.actionButton, styles.secondaryButton]}
          onPress={() => setShowRating(!showRating)}
        >
          <Ionicons name="star-outline" size={24} color="#4655b9" />
          <Text style={[styles.actionButtonText, { color: '#4655b9' }]}>
            Đánh giá khóa học
          </Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.actionButton, styles.tertiaryButton]}
          onPress={handleRetake}
        >
          <Ionicons name="refresh-outline" size={24} color="#666" />
          <Text style={[styles.actionButtonText, { color: '#666' }]}>
            Học lại khóa học
          </Text>
        </TouchableOpacity>
      </View>

      {/* Rating Section */}
      {showRating && course && (
        <View style={styles.ratingContainer}>
          <Text style={styles.ratingTitle}>Đánh giá khóa học</Text>
          <CourseRating 
            courseId={course._id}
            onRatingSubmitted={() => {
              setShowRating(false);
              Alert.alert('Cảm ơn!', 'Cảm ơn bạn đã đánh giá khóa học.');
            }}
          />
        </View>
      )}

      {/* Course Stats */}
      <View style={styles.statsContainer}>
        <Text style={styles.statsTitle}>Thống kê khóa học</Text>
        
        <View style={styles.statRow}>
          <Ionicons name="play-circle-outline" size={20} color="#4655b9" />
          <Text style={styles.statLabel}>Tổng số video:</Text>
          <Text style={styles.statValue}>{course?.videos?.length || 0}</Text>
        </View>

        <View style={styles.statRow}>
          <Ionicons name="checkmark-circle-outline" size={20} color="#4CAF50" />
          <Text style={styles.statLabel}>Đã hoàn thành:</Text>
          <Text style={styles.statValue}>{course?.videos?.length || 0}</Text>
        </View>

        <View style={styles.statRow}>
          <Ionicons name="time-outline" size={20} color="#FF9800" />
          <Text style={styles.statLabel}>Thời lượng:</Text>
          <Text style={styles.statValue}>{course?.duration || 'N/A'}</Text>
        </View>
      </View>

      {/* Back Button */}
      <TouchableOpacity 
        style={styles.backButton}
        onPress={onNavigateBack}
      >
        <Text style={styles.backButtonText}>Quay lại danh sách khóa học</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  completionBanner: {
    paddingHorizontal: 20,
    paddingVertical: 40,
    alignItems: 'center',
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  achievementIcon: {
    marginBottom: 20,
    padding: 15,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 50,
  },
  congratsTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 10,
  },
  congratsSubtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.9)',
    marginBottom: 15,
  },
  courseTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: 'white',
    textAlign: 'center',
    marginBottom: 25,
  },
  progressContainer: {
    width: '100%',
    alignItems: 'center',
  },
  progressText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 10,
  },
  progressBar: {
    width: '80%',
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 4,
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#FFD700',
    borderRadius: 4,
  },
  progressPercent: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFD700',
  },
  actionsContainer: {
    padding: 20,
    gap: 15,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 12,
    gap: 10,
  },
  primaryButton: {
    backgroundColor: '#4655b9',
  },
  secondaryButton: {
    backgroundColor: 'white',
    borderWidth: 2,
    borderColor: '#4655b9',
  },
  tertiaryButton: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
  ratingContainer: {
    backgroundColor: 'white',
    margin: 20,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  ratingTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 15,
    textAlign: 'center',
  },
  statsContainer: {
    backgroundColor: 'white',
    margin: 20,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 15,
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    gap: 12,
  },
  statLabel: {
    flex: 1,
    fontSize: 14,
    color: '#666',
  },
  statValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  backButton: {
    backgroundColor: '#f8f9fa',
    marginHorizontal: 20,
    marginVertical: 30,
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
  },
  backButtonText: {
    fontSize: 16,
    color: '#666',
  },
});

export default CourseCompletionView; 