import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  Modal,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { rateCourse, getCourseRatings } from '../services/courseService';

const CourseRating = ({ courseId }) => {
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [ratings, setRatings] = useState([]);
  const [isLoadingRatings, setIsLoadingRatings] = useState(false);
  const [showAllRatings, setShowAllRatings] = useState(false);

  useEffect(() => {
    loadRatings();
  }, [courseId]);

  const loadRatings = async () => {
    try {
      setIsLoadingRatings(true);
      const response = await getCourseRatings(courseId);
      setRatings(response || []);
    } catch (error) {
      console.error('Error loading ratings:', error);
    } finally {
      setIsLoadingRatings(false);
    }
  };

  const handleRatingSubmit = async () => {
    if (rating === 0) {
      Alert.alert('Thông báo', 'Vui lòng chọn số sao đánh giá');
      return;
    }

    try {
      setIsSubmitting(true);
      await rateCourse(courseId, rating, comment.trim());
      
      Alert.alert(
        'Thành công',
        'Cảm ơn bạn đã đánh giá khóa học!',
        [
          {
            text: 'OK',
            onPress: () => {
              setShowRatingModal(false);
              setRating(0);
              setComment('');
              loadRatings(); // Reload ratings
            },
          },
        ]
      );
    } catch (error) {
      Alert.alert('Lỗi', error.message || 'Không thể gửi đánh giá');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStars = (currentRating, onPress = null, size = 24) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <TouchableOpacity
          key={i}
          onPress={() => onPress && onPress(i)}
          disabled={!onPress}
          style={styles.starButton}
        >
          <Ionicons
            name={i <= currentRating ? "star" : "star-outline"}
            size={size}
            color={i <= currentRating ? "#FFD700" : "#ccc"}
          />
        </TouchableOpacity>
      );
    }
    return <View style={styles.starsContainer}>{stars}</View>;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const averageRating = ratings.length > 0 
    ? ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length 
    : 0;

  const ratingCounts = [5, 4, 3, 2, 1].map(star => 
    ratings.filter(r => r.rating === star).length
  );

  return (
    <View style={styles.container}>
      {/* Rating Summary */}
      <View style={styles.summaryContainer}>
        <Text style={styles.title}>Đánh giá khóa học</Text>
        
        <View style={styles.ratingOverview}>
          <View style={styles.averageRating}>
            <Text style={styles.averageNumber}>
              {averageRating.toFixed(1)}
            </Text>
            {renderStars(Math.round(averageRating), null, 20)}
            <Text style={styles.totalRatings}>
              ({ratings.length} đánh giá)
            </Text>
          </View>

          <View style={styles.ratingDistribution}>
            {ratingCounts.map((count, index) => {
              const star = 5 - index;
              const percentage = ratings.length > 0 
                ? (count / ratings.length) * 100 
                : 0;
              
              return (
                <View key={star} style={styles.distributionRow}>
                  <Text style={styles.starNumber}>{star}</Text>
                  <Ionicons name="star" size={14} color="#FFD700" />
                  <View style={styles.distributionBar}>
                    <View 
                      style={[
                        styles.distributionFill, 
                        { width: `${percentage}%` }
                      ]} 
                    />
                  </View>
                  <Text style={styles.countText}>{count}</Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Add Rating Button */}
        <TouchableOpacity
          style={styles.addRatingButton}
          onPress={() => setShowRatingModal(true)}
        >
          <LinearGradient
            colors={['#5966c0', '#4655b9']}
            style={styles.addRatingGradient}
          >
            <Ionicons name="star-outline" size={20} color="#fff" />
            <Text style={styles.addRatingText}>Đánh giá khóa học</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>

      {/* Recent Ratings */}
      <View style={styles.ratingsContainer}>
        <View style={styles.ratingsHeader}>
          <Text style={styles.ratingsTitle}>Đánh giá gần đây</Text>
          {ratings.length > 3 && (
            <TouchableOpacity onPress={() => setShowAllRatings(true)}>
              <Text style={styles.viewAllText}>Xem tất cả</Text>
            </TouchableOpacity>
          )}
        </View>

        {isLoadingRatings ? (
          <ActivityIndicator size="small" color="#4655b9" />
        ) : ratings.length === 0 ? (
          <Text style={styles.noRatingsText}>
            Chưa có đánh giá nào. Hãy là người đầu tiên!
          </Text>
        ) : (
          ratings.slice(0, 3).map((ratingItem, index) => (
            <View key={index} style={styles.ratingItem}>
              <View style={styles.ratingHeader}>
                <Text style={styles.userName}>
                  {ratingItem.user?.fullName || 'Người dùng'}
                </Text>
                {renderStars(ratingItem.rating, null, 16)}
              </View>
              <Text style={styles.ratingDate}>
                {formatDate(ratingItem.createdAt)}
              </Text>
              {ratingItem.comment && (
                <Text style={styles.ratingComment}>
                  {ratingItem.comment}
                </Text>
              )}
            </View>
          ))
        )}
      </View>

      {/* Rating Modal */}
      <Modal
        visible={showRatingModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowRatingModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Đánh giá khóa học</Text>
              <TouchableOpacity
                onPress={() => setShowRatingModal(false)}
                style={styles.closeButton}
              >
                <Ionicons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>

            <View style={styles.ratingSection}>
              <Text style={styles.ratingLabel}>Bạn cảm thấy khóa học thế nào?</Text>
              {renderStars(rating, setRating, 32)}
            </View>

            <View style={styles.commentSection}>
              <Text style={styles.commentLabel}>Nhận xét (tùy chọn):</Text>
              <TextInput
                style={styles.commentInput}
                multiline
                numberOfLines={4}
                placeholder="Chia sẻ cảm nhận của bạn về khóa học..."
                value={comment}
                onChangeText={setComment}
                textAlignVertical="top"
              />
            </View>

            <TouchableOpacity
              style={[
                styles.submitButton,
                (rating === 0 || isSubmitting) && styles.disabledButton,
              ]}
              onPress={handleRatingSubmit}
              disabled={rating === 0 || isSubmitting}
            >
              <LinearGradient
                colors={['#5966c0', '#4655b9']}
                style={styles.submitGradient}
              >
                {isSubmitting ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.submitButtonText}>Gửi đánh giá</Text>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* All Ratings Modal */}
      <Modal
        visible={showAllRatings}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAllRatings(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.allRatingsModal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Tất cả đánh giá</Text>
              <TouchableOpacity
                onPress={() => setShowAllRatings(false)}
                style={styles.closeButton}
              >
                <Ionicons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.allRatingsContent}>
              {ratings.map((ratingItem, index) => (
                <View key={index} style={styles.ratingItem}>
                  <View style={styles.ratingHeader}>
                    <Text style={styles.userName}>
                      {ratingItem.user?.fullName || 'Người dùng'}
                    </Text>
                    {renderStars(ratingItem.rating, null, 16)}
                  </View>
                  <Text style={styles.ratingDate}>
                    {formatDate(ratingItem.createdAt)}
                  </Text>
                  {ratingItem.comment && (
                    <Text style={styles.ratingComment}>
                      {ratingItem.comment}
                    </Text>
                  )}
                </View>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginVertical: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  summaryContainer: {
    marginBottom: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  ratingOverview: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  averageRating: {
    flex: 1,
    alignItems: 'center',
  },
  averageNumber: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  starsContainer: {
    flexDirection: 'row',
    marginBottom: 5,
  },
  starButton: {
    padding: 2,
  },
  totalRatings: {
    fontSize: 12,
    color: '#666',
  },
  ratingDistribution: {
    flex: 1.5,
    paddingLeft: 20,
  },
  distributionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  starNumber: {
    fontSize: 12,
    color: '#666',
    width: 12,
  },
  distributionBar: {
    flex: 1,
    height: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 4,
    marginHorizontal: 8,
  },
  distributionFill: {
    height: '100%',
    backgroundColor: '#FFD700',
    borderRadius: 4,
  },
  countText: {
    fontSize: 12,
    color: '#666',
    width: 20,
    textAlign: 'right',
  },
  addRatingButton: {
    borderRadius: 8,
    overflow: 'hidden',
  },
  addRatingGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  addRatingText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  ratingsContainer: {
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 20,
  },
  ratingsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  ratingsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  viewAllText: {
    fontSize: 14,
    color: '#4655b9',
  },
  noRatingsText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    fontStyle: 'italic',
    paddingVertical: 20,
  },
  ratingItem: {
    marginBottom: 15,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  ratingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  userName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  ratingDate: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  ratingComment: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    width: '90%',
    maxWidth: 400,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    padding: 5,
  },
  ratingSection: {
    alignItems: 'center',
    marginBottom: 20,
  },
  ratingLabel: {
    fontSize: 16,
    color: '#333',
    marginBottom: 15,
  },
  commentSection: {
    marginBottom: 20,
  },
  commentLabel: {
    fontSize: 14,
    color: '#333',
    marginBottom: 10,
  },
  commentInput: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    minHeight: 80,
  },
  submitButton: {
    borderRadius: 8,
    overflow: 'hidden',
  },
  disabledButton: {
    opacity: 0.5,
  },
  submitGradient: {
    paddingVertical: 15,
    alignItems: 'center',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  allRatingsModal: {
    backgroundColor: '#fff',
    borderRadius: 12,
    width: '95%',
    maxHeight: '80%',
  },
  allRatingsContent: {
    padding: 20,
  },
});

export default CourseRating; 