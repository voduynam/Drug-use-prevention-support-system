import React, { useState, useEffect, useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Dimensions,
  StatusBar,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import HeaderBack from '../components/HeaderBack';
import { getCourseDetailEnroll, enrollCourse } from '../services/courseService';
import { EnrolledCoursesContext } from '../contexts/EnrolledCoursesContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createCoursePayment } from '../services/courseService';
import paymentService from '../services/paymentService';

const { width, height } = Dimensions.get('window');

const CourseEnrollScreen = ({ route, navigation }) => {
  const { courseId } = route.params;
  const { fetchEnrolledCourses } = useContext(EnrolledCoursesContext);

  // State
  const [course, setCourse] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEnrolling, setIsEnrolling] = useState(false);

  useEffect(() => {
    loadCourseDetail();
  }, [courseId]);

  const loadCourseDetail = async () => {
    try {
      setIsLoading(true);
      const response = await getCourseDetailEnroll(courseId);
      setCourse(response.data);
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể tải thông tin khóa học');
      navigation.goBack();
    } finally {
      setIsLoading(false);
    }
  };

  const handleEnroll = async () => {
    if (course.isFree || !course.price || course.price <= 0) {
      // Free course - enroll directly
      Alert.alert(
        'Đăng ký khóa học',
        'Bạn có chắc chắn muốn đăng ký khóa học miễn phí này?',
        [
          { text: 'Hủy', style: 'cancel' },
          {
            text: 'Đăng ký',
            onPress: async () => {
              try {
                setIsEnrolling(true);
                await enrollCourse(courseId);
                await fetchEnrolledCourses();
                Alert.alert(
                  'Thành công',
                  'Bạn đã đăng ký khóa học thành công!',
                  [
                    {
                      text: 'Bắt đầu học',
                      onPress: () => navigation.replace('CourseDetail', { courseId }),
                    },
                  ]
                );
              } catch (error) {
                Alert.alert('Lỗi', error.message || 'Không thể đăng ký khóa học');
              } finally {
                setIsEnrolling(false);
              }
            },
          },
        ]
      );
    } else {
      // Paid course - tạo đơn thanh toán và chuyển sang WebView
      try {
        setIsEnrolling(true);
        console.log('[Thanh toán] Bắt đầu tạo đơn thanh toán cho courseId:', courseId);
        const res = await createCoursePayment(courseId); // trả về { approveUrl, orderId, paymentId }
        console.log('[Thanh toán] Response từ backend:', res);
        // Lưu orderId/paymentId vào AsyncStorage
        await AsyncStorage.setItem('pendingPayment', JSON.stringify({
          orderId: res.orderId,
          paymentId: res.paymentId,
          courseId
        }));
        console.log('[CourseEnrollScreen] Lưu pendingPayment:', { orderId: res.orderId, paymentId: res.paymentId, courseId });
        navigation.navigate('PayPalWebView', { approveUrl: res.approveUrl, orderId: res.orderId, courseId });
        console.log('[Thanh toán] Đã chuyển sang màn hình PayPalWebView');
      } catch (error) {
        console.log('Lỗi tạo đơn thanh toán:', error?.response?.data || error?.message || error);
        Alert.alert('Lỗi', 'Không thể tạo đơn thanh toán');
      } finally {
        setIsEnrolling(false);
      }
    }
  };

  const formatDuration = (minutes) => {
    if (!minutes) return '0m';
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  const getAgeGroupText = (ageGroup) => {
    if (Array.isArray(ageGroup)) {
      return ageGroup.map(group => {
        switch (group) {
          case 'students': return 'Học sinh';
          case 'university-students': return 'Sinh viên';
          case 'parents': return 'Phụ huynh';
          case 'teachers': return 'Giáo viên';
          case 'adults': return 'Người lớn';
          case 'elderly': return 'Người cao tuổi';
          case 'other': return 'Khác';
          default: return group;
        }
      }).join(', ');
    }
    return ageGroup || 'Không xác định';
  };

  const getDrugPreventionText = (specialties) => {
    const map = {
      'addiction-counseling': 'Tư vấn cai nghiện',
      'prevention-education': 'Giáo dục phòng ngừa',
      'harm-reduction': 'Giảm tác hại',
      'family-therapy': 'Trị liệu gia đình',
      'peer-support': 'Hỗ trợ đồng đẳng',
      'crisis-intervention': 'Can thiệp khủng hoảng',
      'recovery-support': 'Hỗ trợ phục hồi',
      'assessment-specialist': 'Chuyên gia đánh giá',
    };
    return (specialties || []).map(s => map[s] || s).join(', ');
  };

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Ionicons
          key={i}
          name={i <= rating ? "star" : "star-outline"}
          size={16}
          color={i <= rating ? "#FFD700" : "#ccc"}
        />
      );
    }
    return stars;
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar barStyle="light-content" backgroundColor="#4655b9" />
        <HeaderBack
          title="Chi tiết khóa học"
          onBack={() => navigation.goBack()}
        />
        <View style={styles.loadingContent}>
          <ActivityIndicator size="large" color="#4655b9" />
          <Text style={styles.loadingText}>Đang tải...</Text>
        </View>
      </View>
    );
  }

  if (!course) {
    return (
      <View style={styles.errorContainer}>
        <StatusBar barStyle="light-content" backgroundColor="#4655b9" />
        <HeaderBack
          title="Chi tiết khóa học"
          onBack={() => navigation.goBack()}
        />
        <View style={styles.errorContent}>
          <Ionicons name="alert-circle-outline" size={48} color="#ccc" />
          <Text style={styles.errorText}>Không tìm thấy khóa học</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#4655b9" />
      
      <HeaderBack
        title="Chi tiết khóa học"
        onBack={() => navigation.goBack()}
      />

      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {/* Course Thumbnail */}
        <View style={styles.thumbnailContainer}>
          <Image 
            source={{ uri: course.thumbnailUrl || 'https://dummyimage.com/400x200/cccccc/fff.jpg&text=Course' }} 
            style={styles.thumbnail}
            resizeMode="cover"
          />
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.7)']}
            style={styles.thumbnailOverlay}
          />
        </View>

        {/* Course Info */}
        <View style={styles.contentContainer}>
          {/* Course Header */}
          <View style={styles.courseHeader}>
            <View style={styles.priceBadge}>
              <Text style={styles.priceBadgeText}>
                {course.isFree || !course.price || course.price <= 0 
                  ? 'Miễn phí' 
                  : `$${course.price}`
                }
              </Text>
            </View>
            
            <Text style={styles.courseTitle}>{course.title}</Text>
            <Text style={styles.courseDescription}>{course.description}</Text>
            
            {/* Meta Info */}
            <View style={styles.metaContainer}>
              <Text style={styles.metaText}>
                <Text style={styles.metaLabel}>Đối tượng: </Text>
                {getAgeGroupText(course.ageGroup)}
              </Text>
              
              {course.drugPreventionSpecialties?.length > 0 && (
                <Text style={styles.metaText}>
                  <Text style={styles.metaLabel}>Chuyên môn: </Text>
                  {getDrugPreventionText(course.drugPreventionSpecialties)}
                </Text>
              )}
              
              <Text style={styles.metaText}>
                <Text style={styles.metaLabel}>Ngày tạo: </Text>
                {new Date(course.createdAt).toLocaleDateString('vi-VN')}
              </Text>
            </View>

            {/* Rating */}
            <View style={styles.ratingContainer}>
              <View style={styles.starsContainer}>
                {renderStars(Math.round(course.averageRating || 0))}
              </View>
              <Text style={styles.ratingText}>
                {(course.averageRating || 0).toFixed(1)}/5 ({course.totalRatings || 0} đánh giá)
              </Text>
            </View>
          </View>

          {/* Course Stats */}
          <View style={styles.statsCard}>
            <Text style={styles.statsTitle}>Thông tin khóa học</Text>
            <View style={styles.statsGrid}>
              <View style={styles.statItem}>
                <Ionicons name="bar-chart" size={20} color="#4655b9" />
                <Text style={styles.statLabel}>Cấp độ</Text>
                <Text style={styles.statValue}>{course.level || 'Cơ bản'}</Text>
              </View>
              <View style={styles.statItem}>
                <Ionicons name="time" size={20} color="#4655b9" />
                <Text style={styles.statLabel}>Thời lượng</Text>
                <Text style={styles.statValue}>{formatDuration(course.duration)}</Text>
              </View>
              <View style={styles.statItem}>
                <Ionicons name="play-circle" size={20} color="#4655b9" />
                <Text style={styles.statLabel}>Bài học</Text>
                <Text style={styles.statValue}>{course.videos?.length || 0}</Text>
              </View>
              <View style={styles.statItem}>
                <Ionicons name="people" size={20} color="#4655b9" />
                <Text style={styles.statLabel}>Học viên</Text>
                <Text style={styles.statValue}>{course.enrollmentsCount || 0}</Text>
              </View>
            </View>
          </View>

          {/* Learning Objectives */}
          {course.learningObjectives && course.learningObjectives.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Bạn sẽ học được gì?</Text>
              {course.learningObjectives.map((objective, index) => (
                <View key={index} style={styles.objectiveItem}>
                  <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
                  <Text style={styles.objectiveText}>{objective}</Text>
                </View>
              ))}
            </View>
          )}

          {/* Requirements */}
          {course.requirements && course.requirements.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Yêu cầu đầu vào</Text>
              {course.requirements.map((requirement, index) => (
                <View key={index} style={styles.requirementItem}>
                  <Ionicons name="information-circle" size={20} color="#2196F3" />
                  <Text style={styles.requirementText}>{requirement}</Text>
                </View>
              ))}
            </View>
          )}

          {/* Course Content Preview */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Nội dung khóa học</Text>
            {course.videos && course.videos.length > 0 ? (
              course.videos.slice(0, 5).map((video, index) => (
                <View key={index} style={styles.videoPreviewItem}>
                  <View style={styles.videoPreviewIcon}>
                    <Ionicons name="play-circle-outline" size={24} color="#666" />
                  </View>
                  <View style={styles.videoPreviewInfo}>
                    <Text style={styles.videoPreviewTitle} numberOfLines={2}>
                      {index + 1}. {video.title}
                    </Text>
                    <Text style={styles.videoPreviewDuration}>
                      {video.duration || '15:00'}
                    </Text>
                  </View>
                  <View style={styles.videoPreviewLock}>
                    <Ionicons name="lock-closed" size={16} color="#ccc" />
                  </View>
                </View>
              ))
            ) : (
              <Text style={styles.emptyText}>Chưa có nội dung</Text>
            )}
            
            {course.videos && course.videos.length > 5 && (
              <Text style={styles.moreContentText}>
                ... và {course.videos.length - 5} bài học khác
              </Text>
            )}
          </View>

          {/* Enroll Button */}
          <View style={styles.enrollSection}>
            <TouchableOpacity 
              style={[styles.enrollButton, isEnrolling && styles.enrollButtonDisabled]} 
              onPress={handleEnroll}
              disabled={isEnrolling}
            >
              <LinearGradient
                colors={['#5966c0', '#4655b9']}
                style={styles.enrollGradient}
              >
                {isEnrolling ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <>
                    <Text style={styles.enrollButtonText}>
                      {course.isFree || !course.price || course.price <= 0
                        ? 'Đăng ký học miễn phí'
                        : `Mua khóa học - $${course.price}`
                      }
                    </Text>
                    <Ionicons name="arrow-forward" size={20} color="#fff" />
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>
            
           
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  loadingContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 20,
    fontSize: 16,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  errorContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    marginTop: 20,
    fontSize: 16,
    color: '#666',
  },
  scrollView: {
    flex: 1,
  },
  thumbnailContainer: {
    height: height * 0.25,
    position: 'relative',
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  thumbnailOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 80,
  },
  contentContainer: {
    padding: 20,
    backgroundColor: '#fff',
    marginTop: -20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  courseHeader: {
    marginBottom: 20,
  },
  priceBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#4CAF50',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    marginBottom: 15,
  },
  priceBadgeText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  courseTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    lineHeight: 32,
    marginBottom: 10,
  },
  courseDescription: {
    fontSize: 16,
    lineHeight: 24,
    color: '#666',
    marginBottom: 15,
  },
  metaContainer: {
    marginBottom: 15,
  },
  metaText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  metaLabel: {
    fontWeight: '600',
    color: '#333',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  starsContainer: {
    flexDirection: 'row',
    marginRight: 10,
  },
  ratingText: {
    fontSize: 14,
    color: '#666',
  },
  statsCard: {
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
  },
  statsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
    textAlign: 'center',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statItem: {
    width: '48%',
    alignItems: 'center',
    marginBottom: 15,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
  },
  statValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginTop: 2,
  },
  section: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  objectiveItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 10,
    paddingHorizontal: 5,
  },
  objectiveText: {
    fontSize: 14,
    color: '#333',
    flex: 1,
    marginLeft: 10,
    lineHeight: 20,
  },
  requirementItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 10,
    paddingHorizontal: 5,
  },
  requirementText: {
    fontSize: 14,
    color: '#333',
    flex: 1,
    marginLeft: 10,
    lineHeight: 20,
  },
  videoPreviewItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  videoPreviewIcon: {
    marginRight: 12,
  },
  videoPreviewInfo: {
    flex: 1,
  },
  videoPreviewTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginBottom: 2,
  },
  videoPreviewDuration: {
    fontSize: 12,
    color: '#666',
  },
  videoPreviewLock: {
    marginLeft: 8,
  },
  moreContentText: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: 10,
  },
  emptyText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  enrollSection: {
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  enrollButton: {
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 15,
  },
  enrollButtonDisabled: {
    opacity: 0.7,
  },
  enrollGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  enrollButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginRight: 10,
  },
  guaranteeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  guaranteeText: {
    fontSize: 12,
    color: '#4CAF50',
    marginLeft: 5,
  },
});

export default CourseEnrollScreen; 
