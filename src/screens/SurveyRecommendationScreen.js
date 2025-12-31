import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  SafeAreaView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import HeaderBack from '../components/HeaderBack';

const SurveyRecommendationScreen = ({ route, navigation }) => {
  const { result, surveyTitle, recommendations } = route.params || {};
  const recs = recommendations?.recommendations || {};
  const [imageErrors, setImageErrors] = useState({});

  const renderRecommendationSection = (title, items, itemType) => {
    if (!items || items.length === 0) return null;

    const getItemInfo = (item) => {
      switch (itemType) {
        case 'consultants':
          return {
            title: item.userId?.name || 'Chuyên viên',
            description: item.bio || 'Không có mô tả',
            specialty: `${item.experienceYears || 0} năm kinh nghiệm • ${item.verification?.isVerified ? 'Đã xác minh' : 'Chưa xác minh'} • ${item.isAvailableOnline ? 'Trực tuyến' : ''}${item.isAvailableInPerson ? (item.isAvailableOnline ? ', Tại trung tâm' : 'Tại trung tâm') : ''}${item.isAvailableForHomeVisit ? (item.isAvailableOnline || item.isAvailableInPerson ? ', Tại nhà' : 'Tại nhà') : ''} • ${item.contactInfo?.location || 'Chưa cập nhật địa chỉ'}`,
            image: item.userId?.avatarUrl || 'https://static.vecteezy.com/system/resources/thumbnails/020/765/399/small_2x/default-profile-account-unknown-icon-black-silhouette-free-vector.jpg'
          };
        case 'courses':
          console.log('[SurveyRecommendationScreen] Course item:', item);
          return {
            title: item.title || 'Khóa học',
            description: item.description || 'Không có mô tả',
            specialty: `${item.duration || 0} phút • ${item.lessonsCount || 0} bài học • ${item.paymentStatus === 'free' ? 'Miễn phí' : `${item.price?.toLocaleString() || 0} VND`}`,
            image: item.thumbnailUrl || 'https://via.placeholder.com/100x100'
          };
        case 'blogs':
          console.log('[SurveyRecommendationScreen] Blog item:', item);
          console.log('[SurveyRecommendationScreen] Blog image URLs:', {
            featuredImageUrl: item.featuredImageUrl,
            thumbnailUrl: item.thumbnailUrl,
            imageUrl: item.imageUrl,
            coverImage: item.coverImage
          });
          return {
            title: item.title || 'Bài viết',
            description: item.description || 'Không có mô tả',
            specialty: `${item.readTime || 0} phút đọc • ${item.author || 'Tác giả'} • ${item.publishedAt ? new Date(item.publishedAt).toLocaleDateString('vi-VN') : 'Chưa cập nhật'}`,
            image: item.featuredImageUrl || item.thumbnailUrl || item.imageUrl || item.coverImage || 'https://dummyimage.com/100x100/cccccc/fff.jpg&text=Blog'
          };
        default:
          return {
            title: item.title || 'Mục',
            description: item.description || 'Không có mô tả',
            specialty: '',
            image: 'https://via.placeholder.com/100x100'
          };
      }
    };

    return (
      <View key={title} style={styles.recommendationSection}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {items.map((item, index) => {
          const itemInfo = getItemInfo(item);
          const imageKey = `${itemType}-${index}`;
          const hasImageError = imageErrors[imageKey];
          
          console.log(`[SurveyRecommendationScreen] Rendering ${itemType} item ${index}:`, {
            title: itemInfo.title,
            image: itemInfo.image,
            itemType,
            hasImageError
          });
          
          return (
            <View key={index} style={styles.recommendationCard}>
              <View style={styles.itemContent}>
                <View style={styles.itemLeft}>
                  {hasImageError ? (
                    <View style={[styles.itemImage, styles.fallbackImage]}>
                      <Ionicons name="image-outline" size={24} color="#ccc" />
                    </View>
                  ) : (
                    <Image 
                      source={{ uri: itemInfo.image }} 
                      style={styles.itemImage}
                      resizeMode="cover"
                      onError={() => {
                        console.log('[SurveyRecommendationScreen] Image failed to load:', itemInfo.image);
                        setImageErrors(prev => ({ ...prev, [imageKey]: true }));
                      }}
                      onLoad={() => {
                        console.log('[SurveyRecommendationScreen] Image loaded successfully:', itemInfo.image);
                      }}
                    />
                  )}
                  <View style={styles.itemTextContainer}>
                    <Text style={styles.itemTitle} numberOfLines={2}>
                      {itemInfo.title}
                    </Text>
                    <Text style={styles.itemDescription} numberOfLines={2}>
                      {itemInfo.description}
                    </Text>
                    <Text style={styles.itemSpecialty} numberOfLines={1}>
                      {itemInfo.specialty}
                    </Text>
                  </View>
                </View>
                
                {/* Action buttons */}
                {itemType === 'consultants' && (
                  <View style={styles.actionButtons}>
                    <TouchableOpacity
                      style={styles.actionButton}
                      onPress={() => {
                        navigation.navigate('ConsultantDetail', { 
                          consultantId: item._id,
                          fromRecommendation: true 
                        });
                      }}
                    >
                      <Text style={styles.actionButtonText}>Xem chi tiết</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.actionButton, styles.bookButton]}
                      onPress={() => {
                        navigation.navigate('SelectConsultationType', { 
                          consultant: item,
                          fromRecommendation: true 
                        });
                      }}
                    >
                      <Text style={styles.bookButtonText}>Đặt lịch</Text>
                    </TouchableOpacity>
                  </View>
                )}
                
                {itemType === 'courses' && (
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => {
                      const courseId = item._id || item.id || item.courseId;
                      console.log('[SurveyRecommendationScreen] Navigating to CourseDetail with:', {
                        courseId: courseId,
                        item: item,
                        availableIds: {
                          _id: item._id,
                          id: item.id,
                          courseId: item.courseId
                        }
                      });
                      
                      if (!courseId) {
                        console.error('[SurveyRecommendationScreen] No courseId found in item:', item);
                        Alert.alert('Lỗi', 'Không tìm thấy ID khóa học');
                        return;
                      }
                      
                      navigation.navigate('CourseDetail', { 
                        courseId: courseId,
                        fromRecommendation: true 
                      });
                    }}
                  >
                    <Text style={styles.actionButtonText}>Xem chi tiết</Text>
                  </TouchableOpacity>
                )}
                
                {itemType === 'blogs' && (
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => {
                      navigation.navigate('BlogDetail', { 
                        blogId: item._id,
                        fromRecommendation: true 
                      });
                    }}
                  >
                    <Text style={styles.actionButtonText}>Đọc bài viết</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          );
        })}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <HeaderBack
        title="Khuyến nghị"
        onBack={() => navigation.goBack()}
      />
      
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Risk Assessment Summary */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Kết quả đánh giá</Text>
          <View style={styles.summaryContent}>
            <View style={styles.summaryItem}>
              <Ionicons name="analytics-outline" size={20} color="#4CAF50" />
              <Text style={styles.summaryLabel}>Mức độ nguy cơ:</Text>
              <Text style={[styles.summaryValue, { color: '#4CAF50' }]}>
                {result?.riskLevel || 'Không xác định'}
              </Text>
            </View>
            <View style={styles.summaryItem}>
              <Ionicons name="trophy-outline" size={20} color="#2196F3" />
              <Text style={styles.summaryLabel}>Điểm số:</Text>
              <Text style={[styles.summaryValue, { color: '#2196F3' }]}>
                {result?.totalScore || 0}/{result?.maxScore || 0}
              </Text>
            </View>
          </View>
        </View>

        {/* Recommendations */}
        <View style={styles.recommendationsContainer}>
          <Text style={styles.recommendationsTitle}>Khuyến nghị dành cho bạn</Text>
          
     
          
          {renderRecommendationSection('Chuyên gia tư vấn', recs.consultants, 'consultants')}
          {renderRecommendationSection('Khóa học phù hợp', recs.courses, 'courses')}
          {renderRecommendationSection('Bài viết hữu ích', recs.blogs, 'blogs')}
          
          {/* Fallback if no specific recommendations */}
          {(!recs.consultants || recs.consultants.length === 0) &&
           (!recs.courses || recs.courses.length === 0) &&
           (!recs.blogs || recs.blogs.length === 0) && (
            <View style={styles.fallbackSection}>
              <Ionicons name="information-circle-outline" size={48} color="#666" />
              <Text style={styles.fallbackText}>
                Chúng tôi đang chuẩn bị khuyến nghị phù hợp cho bạn.
              </Text>
            </View>
          )}
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtonsContainer}>
          <TouchableOpacity
            style={[styles.actionButtonLarge, styles.secondaryButton]}
            onPress={() => {
              try {
                // Try to navigate to the Surveys tab
                navigation.navigate('MainTabs', { screen: 'Surveys' });
              } catch (error) {
                console.log('[SurveyRecommendationScreen] Navigation error:', error);
                // Fallback: try to navigate directly
                navigation.navigate('Surveys');
              }
            }}
          >
            <Ionicons name="clipboard-outline" size={20} color="#5966c0" />
            <Text style={styles.secondaryButtonText}>Làm khảo sát khác</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  scrollView: {
    flex: 1,
  },
  summaryCard: {
    backgroundColor: '#fff',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  summaryContent: {
    gap: 8,
  },
  summaryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#666',
    flex: 1,
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  recommendationsContainer: {
    paddingHorizontal: 16,
  },
  recommendationsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  recommendationSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  recommendationCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  itemContent: {
    flexDirection: 'row',
    padding: 16,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  itemLeft: {
    flexDirection: 'row',
    flex: 1,
    alignItems: 'center',
  },
  itemImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 12,
  },
  fallbackImage: {
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemTextContainer: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  itemDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
    lineHeight: 18,
  },
  itemSpecialty: {
    fontSize: 12,
    color: '#999',
    lineHeight: 16,
  },
  actionButtons: {
    alignItems: 'flex-end',
    gap: 8,
  },
  actionButton: {
    backgroundColor: '#5966c0',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  bookButton: {
    backgroundColor: '#4CAF50',
  },
  bookButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  fallbackSection: {
    alignItems: 'center',
    padding: 32,
    backgroundColor: '#fff',
    borderRadius: 12,
  },
  fallbackText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginTop: 12,
  },
  actionButtonsContainer: {
    padding: 16,
    gap: 12,
  },
  actionButtonLarge: {
    backgroundColor: '#5966c0',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  actionButtonLargeText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  secondaryButton: {
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#5966c0',
  },
  secondaryButtonText: {
    color: '#5966c0',
    fontSize: 16,
    fontWeight: 'bold',
  },
  debugSection: {
    backgroundColor: '#f0f0f0',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  debugText: {
    fontSize: 14,
    color: '#333',
    textAlign: 'center',
  },
});

export default SurveyRecommendationScreen; 