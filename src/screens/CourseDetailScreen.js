import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Dimensions,
  StatusBar,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import HeaderBack from "../components/HeaderBack";
import VideoPlayer from "../components/VideoPlayer";
import QuizSection from "../components/QuizSection";
import CourseRating from "../components/CourseRating";
import CourseCompletionView from "../components/CourseCompletionView";
import DiscussionSection from "../components/DiscussionSection";
import ChatSupportModal from "../components/ChatSupportModal";
import { getCourseDetail, getCourseInfo, getCourseFromList, getCoursePreview } from "../services/courseService";
import useCourseProgress from "../hooks/useCourseProgress";
import axiosInstance from "../utils/axiosInstance";

const { width, height } = Dimensions.get("window");

const CourseDetailScreen = ({ route, navigation }) => {
  const { courseId, fromRecommendation } = route.params;

  console.log('[CourseDetailScreen] Route params:', route.params);
  console.log('[CourseDetailScreen] CourseId:', courseId);
  console.log('[CourseDetailScreen] FromRecommendation:', fromRecommendation);

  // Use custom hook for progress management only if not from recommendation
  const progressHook = useCourseProgress(fromRecommendation ? null : courseId);
  const {
    progress,
    complete,
    progressLoading,
    updateProgress,
    updateQuizCompletion,
    isVideoWatched,
    isQuizPassed,
    getNextIncompleteVideoIndex,
    canAccessVideo,
    getOverallProgress,
    shouldShowQuiz,
    accessQuiz,
    resetQuizAccess,
    cleanupInvalidEntries,
    resetCourseProgress,
  } = fromRecommendation ? {
    progress: {},
    complete: false,
    progressLoading: false,
    updateProgress: () => {},
    updateQuizCompletion: () => {},
    isVideoWatched: () => false,
    isQuizPassed: () => false,
    getNextIncompleteVideoIndex: () => 0,
    canAccessVideo: () => false,
    getOverallProgress: () => 0,
    shouldShowQuiz: () => false,
    accessQuiz: () => {},
    resetQuizAccess: () => {},
    cleanupInvalidEntries: () => {},
    resetCourseProgress: () => {},
  } : progressHook;

  // State
  const [course, setCourse] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentVideo, setCurrentVideo] = useState(0);
  const [isEnrolled, setIsEnrolled] = useState(true);
  const [activeTab, setActiveTab] = useState('learning'); // 'learning' or 'discussion'
  const [showChatSupport, setShowChatSupport] = useState(false);
  const [isInLearningSession, setIsInLearningSession] = useState(false);

  // Load course data
  useEffect(() => {
    loadCourseDetail();
  }, [courseId]);

  // One-time cleanup for invalid entries (development aid)
  useEffect(() => {
    const shouldCleanup = __DEV__ && courseId; // Only in development
    if (shouldCleanup) {
      console.log("🔧 Development mode: Debug functions available");
      
      // Uncomment below line to auto-cleanup on mount:
      // cleanupInvalidEntries();
    }
  }, [courseId, cleanupInvalidEntries, updateProgress, updateQuizCompletion]);

  // Update current video when progress changes (only if not from recommendation)
  useEffect(() => {
    if (!fromRecommendation && !progressLoading && course && course.videos) {
      const nextIndex = getNextIncompleteVideoIndex(course.videos);
      setCurrentVideo(nextIndex);
    }
  }, [course, progress, progressLoading, getNextIncompleteVideoIndex, fromRecommendation]);

  const loadCourseDetail = async () => {
    try {
      setIsLoading(true);
      console.log("Loading course detail...");
      
      let response;
      
      // If coming from recommendation, go directly to enrollment
      if (fromRecommendation) {
        console.log("From recommendation - going directly to enrollment");
        try {
          response = await getCoursePreview(courseId);
          console.log("Course loaded from preview (from recommendation)");
          // Navigate directly to enrollment instead of showing preview
          navigation.replace('CourseEnroll', { courseId });
          return;
        } catch (previewError) {
          console.log("Preview failed, trying info endpoint...");
          try {
            response = await getCourseInfo(courseId);
            console.log("Course loaded from info endpoint (from recommendation)");
            // Navigate directly to enrollment
            navigation.replace('CourseEnroll', { courseId });
            return;
          } catch (infoError) {
            console.error("All endpoints failed, creating fallback object");
            response = {
              _id: courseId,
              title: "Khóa học",
              description: "Thông tin khóa học không khả dụng",
              videos: [],
              isEnrolled: false
            };
            // Navigate directly to enrollment
            navigation.replace('CourseEnroll', { courseId });
            return;
          }
        }
      } else {
        // Normal flow - try detail endpoint first (for enrolled users)
        try {
          response = await getCourseDetail(courseId);
          console.log("Course loaded from detail endpoint (enrolled)");
          setIsEnrolled(true);
        } catch (detailError) {
          console.log("Detail endpoint failed (not enrolled), trying preview...");
          // If not enrolled, try to get basic course info
          try {
            response = await getCoursePreview(courseId);
            console.log("Course loaded from preview (not enrolled)");
            setIsEnrolled(false);
          } catch (previewError) {
            console.log("Preview failed, trying info endpoint...");
            // Last resort: try info endpoint
            try {
              response = await getCourseInfo(courseId);
              console.log("Course loaded from info endpoint");
              // Check enrollment status from response
              setIsEnrolled(response.isEnrolled || false);
            } catch (infoError) {
              console.error("All endpoints failed, creating fallback object");
              // Create a basic course object from available data
              response = {
                _id: courseId,
                title: "Khóa học",
                description: "Thông tin khóa học không khả dụng",
                videos: [],
                isEnrolled: false
              };
              setIsEnrolled(false);
            }
          }
        }
      }

      setCourse(response);
      console.log(`📚 Course loaded: ${response.title} (${response.videos?.length || 0} videos), Enrolled: ${isEnrolled}`);
      
      // Check if any video IDs are invalid
      const invalidVideos = response.videos?.filter(
        (v) =>
          !v._id ||
          !v.id ||
          typeof v._id !== "string" ||
          typeof v.id !== "string"
      );
      if (invalidVideos?.length > 0) {
        console.warn("⚠️ Found videos with invalid IDs:", invalidVideos);
      }
    } catch (error) {
      console.error("Error loading course detail:", error);
      Alert.alert("Lỗi", "Không thể tải thông tin khóa học");
      navigation.goBack();
    } finally {
      setIsLoading(false);
    }
  };

  const formatDuration = (minutes) => {
    if (!minutes) return "0m";
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  const handleVideoComplete = async (videoId) => {
    if (!videoId) {
      console.error("handleVideoComplete called with undefined videoId");
      return;
    }

    console.log(`✅ Video completed: ${videoId}`);
    try {
      await updateProgress(videoId, true, 100);
    } catch (error) {
      console.error("❌ Error updating video progress:", error);
    }
  };

  const handleQuizComplete = async (videoId, quizPassed = true) => {
    if (!videoId) {
      console.error("handleQuizComplete called with undefined videoId");
      return;
    }

    console.log(`🎯 Quiz ${quizPassed ? 'passed' : 'failed'}: ${videoId}`);

    try {
      if (quizPassed) {
        await updateQuizCompletion(videoId, true);
        await accessQuiz(videoId);

        // Kiểm tra xem có phải video cuối cùng không
        const isLastVideo = currentVideo + 1 >= course.videos.length;
        const isLastQuiz = currentVideo === course.videos.length - 1;
        
        console.log(`🏁 Quiz completed - isLastVideo: ${isLastVideo}, isLastQuiz: ${isLastQuiz}`);

        if (isLastQuiz) {
          // Nếu là quiz cuối cùng, hiển thị thông báo và delay 5 giây
          console.log("🏆 Course completed after final quiz!");
          
          Alert.alert(
            'Chúc mừng!',
            'Bạn đã hoàn thành khóa học. Chuyển sang trang hoàn thành sau 5 giây...',
            [{ text: 'OK' }]
          );
          
          // Delay 5 giây trước khi chuyển sang completion view
          setTimeout(() => {
            console.log("⏰ 5 seconds passed, showing completion view");
            setIsInLearningSession(false);
          }, 5000);
          
        } else {
          // Nếu không phải quiz cuối, chuyển sang video tiếp theo
          console.log("📹 Moving to next video after quiz");
          setCurrentVideo((prev) => prev + 1);
        }
      } else {
        await updateQuizCompletion(videoId, false);
        Alert.alert(
          'Chưa đạt yêu cầu',
          'Bạn cần làm lại bài quiz để tiếp tục học.',
          [{ text: 'OK' }]
        );
      }
    } catch (error) {
      console.error("❌ Error handling quiz completion:", error);
      Alert.alert('Lỗi', 'Không thể cập nhật kết quả quiz. Vui lòng thử lại.');
    }
  };

  // Completion view handlers
  const handleRetakeCourse = async () => {
    try {
      // Reset progress and go back to learning mode
      await resetCourseProgress();
      setCurrentVideo(0);
      console.log('🔄 Course retake initiated');
    } catch (error) {
      console.error('❌ Error during retake:', error);
      Alert.alert('Lỗi', 'Không thể reset khóa học. Vui lòng thử lại.');
    }
  };

  const handleViewCertificate = () => {
    // TODO: Navigate to certificates screen when it exists
    Alert.alert(
      'Chứng chỉ',
      'Chứng chỉ của bạn đang được xử lý. Vui lòng kiểm tra lại sau.',
      [{ text: 'OK' }]
    );
  };

  const handleNavigateBack = () => {
    navigation.goBack();
  };

  // Check if course is completed - render completion view
  if (complete && course && !isLoading && !progressLoading && !isInLearningSession) {
    console.log('🎯 Rendering completion view - complete:', complete, 'course:', course.title);
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#4655b9" />
        <HeaderBack
          title="Khóa học hoàn thành"
          onBack={handleNavigateBack}
        />
        <CourseCompletionView
          course={course}
          overallProgress={getOverallProgress(course.videos)}
          onRetakeCourse={handleRetakeCourse}
          onViewCertificate={handleViewCertificate}
          onNavigateBack={handleNavigateBack}
        />
        
        {/* Chat Support Modal */}
        <ChatSupportModal
          visible={showChatSupport}
          onClose={() => setShowChatSupport(false)}
          courseId={courseId}
          courseTitle={course?.title}
        />
      </View>
    );
  }

  // Debug log để kiểm tra completion state
  console.log('🔍 CourseDetailScreen render - complete:', complete, 'progressLoading:', progressLoading, 'isInLearningSession:', isInLearningSession, 'course:', course?.title);

  // Loading state
  if (isLoading || progressLoading) {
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

  // Learning view (main content)
  if (!isLoading && (!progressLoading || fromRecommendation) && course) {
    // If not enrolled, show course info with enrollment option
    if (!isEnrolled) {
      return (
        <View style={styles.container}>
          <StatusBar barStyle="light-content" backgroundColor="#4655b9" />
          <HeaderBack title={course.title} onBack={() => navigation.goBack()} />

          <ScrollView
            style={styles.scrollView}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.courseInfoContainer}>
              {/* Course Header */}
              <View style={styles.courseHeader}>
                <Image 
                  source={{ uri: course.thumbnailUrl || 'https://via.placeholder.com/300x200' }}
                  style={styles.courseThumbnail}
                  resizeMode="cover"
                />
                <View style={styles.courseHeaderInfo}>
                  <Text style={styles.courseTitle}>{course.title}</Text>
                  <Text style={styles.courseDescription}>{course.description}</Text>
                  <View style={styles.courseStats}>
                    <View style={styles.statItem}>
                      <Ionicons name="time-outline" size={16} color="#666" />
                      <Text style={styles.statText}>{formatDuration(course.duration)}</Text>
                    </View>
                    <View style={styles.statItem}>
                      <Ionicons name="layers-outline" size={16} color="#666" />
                      <Text style={styles.statText}>{course.videos?.length || 0} bài học</Text>
                    </View>
                    <View style={styles.statItem}>
                      <Ionicons name="people-outline" size={16} color="#666" />
                      <Text style={styles.statText}>{course.enrolledCount || 0} học viên</Text>
                    </View>
                  </View>
                </View>
              </View>

              {/* Course Details */}
              <View style={styles.courseDetails}>
                <Text style={styles.sectionTitle}>Nội dung khóa học</Text>
                {course.videos?.map((video, index) => (
                  <View key={video._id || index} style={styles.videoItem}>
                    <View style={styles.videoInfo}>
                      <Text style={styles.videoTitle}>{video.title}</Text>
                      <Text style={styles.videoDuration}>{formatDuration(video.duration)}</Text>
                    </View>
                    <Ionicons name="lock-closed" size={20} color="#ccc" />
                  </View>
                ))}
              </View>

              {/* Enrollment Button */}
              <TouchableOpacity
                style={styles.enrollButton}
                onPress={() => navigation.navigate('CourseEnroll', { courseId })}
              >
                <LinearGradient
                  colors={['#4CAF50', '#45a049']}
                  style={styles.enrollGradient}
                >
                  <Ionicons name="school-outline" size={24} color="#fff" />
                  <Text style={styles.enrollButtonText}>Đăng ký khóa học</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      );
    }

    // If enrolled, show learning content
    const current = course.videos?.[currentVideo];
    
    if (!current) {
      console.warn(`❌ No video at index ${currentVideo}, total: ${course.videos?.length || 0}`);
    }

    console.log(`📹 Current video: ${currentVideo + 1}/${course.videos.length} - ${current?.title || 'Unknown'}`);

    // Set learning session khi user vào học
    if (!isInLearningSession) {
      setIsInLearningSession(true);
      console.log('🎓 Started learning session');
    }

    // Get video ID consistently (try different field names)
    const videoDbId = current?._id || current?.id;
    const youtubeVideoId = current?.videoId || current?.youtube_id || current?.video_url;

    if (current) {
      if (!videoDbId) {
        console.error("No video DB ID found:", current);
        return (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>Lỗi: Không tìm thấy ID video</Text>
          </View>
        );
      }

      return (
        <View style={styles.container}>
          <StatusBar barStyle="light-content" backgroundColor="#4655b9" />
          <HeaderBack title={course.title} onBack={() => navigation.goBack()} />
          
          {/* Chat Support Button */}
          <TouchableOpacity
            style={styles.chatSupportButton}
            onPress={() => setShowChatSupport(true)}
          >
            <Ionicons name="chatbubbles-outline" size={24} color="#fff" />
          </TouchableOpacity>

          {/* Tab Navigation */}
          <View style={styles.tabContainer}>
            <TouchableOpacity
              style={[styles.tab, activeTab === 'learning' && styles.activeTab]}
              onPress={() => setActiveTab('learning')}
            >
              <Text style={[styles.tabText, activeTab === 'learning' && styles.activeTabText]}>
                Học tập
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tab, activeTab === 'discussion' && styles.activeTab]}
              onPress={() => setActiveTab('discussion')}
            >
              <Text style={[styles.tabText, activeTab === 'discussion' && styles.activeTabText]}>
                Thảo luận
              </Text>
            </TouchableOpacity>
          </View>

          {activeTab === 'learning' ? (
            <ScrollView
              style={styles.scrollView}
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.learningContainer}>
                <View style={styles.progressIndicator}>
                  <Text style={styles.progressText}>
                    Video {currentVideo + 1}/{course.videos.length}
                  </Text>
                  <View style={styles.progressBar}>
                    <View
                      style={[
                        styles.progressFill,
                        {
                          width: `${
                            ((currentVideo + 1) / course.videos.length) * 100
                          }%`,
                        },
                      ]}
                    />
                  </View>
                </View>

                {(() => {
                  const showQuiz = shouldShowQuiz(videoDbId);
                  const isWatched = isVideoWatched(videoDbId);

                  console.log(`🎮 Rendering: ${showQuiz ? "QuizSection" : "VideoPlayer"} for video ${videoDbId}`);
                  console.log(`🔍 Video ${videoDbId} - isWatched: ${isWatched}, showQuiz: ${showQuiz}`);

                  return !showQuiz ? (
                    <VideoPlayer
                      videoId={youtubeVideoId}
                      isCompleted={isWatched}
                      onComplete={() => handleVideoComplete(videoDbId)}
                      onForceReplay={() => {
                        console.log("Force replay video:", videoDbId);
                      }}
                    />
                  ) : (
                    <QuizSection
                      questions={current.quiz}
                      videoId={videoDbId}
                      onQuizComplete={(passed) =>
                        handleQuizComplete(videoDbId, passed)
                      }
                      onRetryVideo={() => {
                        console.log("Retry video before quiz:", videoDbId);
                      }}
                    />
                  );
                })()}
              </View>
            </ScrollView>
          ) : (
            // Discussion Tab
            <DiscussionSection 
              courseId={courseId} 
              videoId={videoDbId}
            />
          )}
          
          {/* Chat Support Modal */}
          <ChatSupportModal
            visible={showChatSupport}
            onClose={() => setShowChatSupport(false)}
            courseId={courseId}
            courseTitle={course?.title}
          />
        </View>
      );
    }
  }

  // If we get here, it means user is not enrolled - shouldn't happen
  return (
    <View style={styles.errorContainer}>
      <StatusBar barStyle="light-content" backgroundColor="#4655b9" />
      <HeaderBack
        title="Chi tiết khóa học"
        onBack={() => navigation.goBack()}
      />
      <View style={styles.errorContent}>
        <Ionicons name="alert-circle-outline" size={48} color="#ccc" />
        <Text style={styles.errorText}>Bạn chưa đăng ký khóa học này</Text>
        <TouchableOpacity
          style={styles.enrollRedirectButton}
          onPress={() => navigation.replace("CourseEnroll", { courseId })}
        >
          <Text style={styles.enrollRedirectText}>Đăng ký ngay</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fa",
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: "#f8f9fa",
  },
  loadingContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 20,
    fontSize: 16,
    color: "#666",
  },
  errorContainer: {
    flex: 1,
    backgroundColor: "#f8f9fa",
  },
  errorContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorText: {
    marginTop: 20,
    fontSize: 16,
    color: "#666",
    marginBottom: 20,
  },
  enrollRedirectButton: {
    backgroundColor: "#4655b9",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  enrollRedirectText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  chatSupportButton: {
    position: 'absolute',
    top: 50,
    right: 20,
    zIndex: 1000,
    backgroundColor: '#00ccff',
    borderRadius: 25,
    padding: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  scrollView: {
    flex: 1,
  },
  tabContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#fff',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  tab: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
  },
  activeTab: {
    backgroundColor: '#4655b9',
    borderRadius: 20,
  },
  tabText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  activeTabText: {
    color: '#fff',
  },
  learningContainer: {
    padding: 20,
  },
  progressIndicator: {
    marginBottom: 20,
  },
  progressText: {
    fontSize: 14,
    color: "#666",
    marginBottom: 10,
    textAlign: "center",
  },
  progressBar: {
    height: 6,
    backgroundColor: "#e0e0e0",
    borderRadius: 3,
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#4655b9",
    borderRadius: 3,
  },
  courseInfoContainer: {
    padding: 20,
  },
  courseHeader: {
    flexDirection: 'row',
    marginBottom: 20,
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  courseThumbnail: {
    width: 120,
    height: 80,
  },
  courseHeaderInfo: {
    flex: 1,
    padding: 10,
    justifyContent: 'space-between',
  },
  courseTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  courseDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
  },
  courseStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statText: {
    fontSize: 12,
    color: '#666',
  },
  courseDetails: {
    marginBottom: 20,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  videoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  videoInfo: {
    flex: 1,
  },
  videoTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 3,
  },
  videoDuration: {
    fontSize: 12,
    color: '#666',
  },
  enrollButton: {
    marginTop: 20,
    borderRadius: 10,
    overflow: 'hidden',
  },
  enrollGradient: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 15,
  },
  enrollButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 10,
  },
});

export default CourseDetailScreen;