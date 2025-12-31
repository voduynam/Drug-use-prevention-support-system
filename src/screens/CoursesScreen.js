import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, StatusBar } from 'react-native';
import HeaderBack from '../components/HeaderBack'; // Assuming this component is well-designed

const CoursesScreen = ({ navigation }) => {
  const courses = [
    {
      id: '684e8be58b4bff6847103eba',
      title: 'The Truth About Drugs: Introduction',
      description: 'Through this interactive course you\'ll learn the reason why people take drugs and the truth about what drugs really are.',
      shortDescription: 'Tìm hiểu về các loại ma túy và tác hại của chúng',
      duration: 371,
      lessons: 8,
      // Use a proper image URL here
      thumbnailUrl: 'https://res.cloudinary.com/dwcbcefvu/image/upload/v1749978084/course-thumbnails/1749978082970-drugs_booklet',
      ageGroup: 'students',
      level: 'beginner',
      status: 'published',
      price: 0,
      isFree: true,
      enrollmentsCount: 8,
      averageRating: 5,
      totalRatings: 1,
      learningObjectives: [
        'Hiểu rõ về các loại ma túy và tác hại của chúng',
        'Học cách nhận diện và từ chối ma túy',
        'Kỹ năng giúp đỡ người thân cai nghiện',
        'Chiến lược phòng chống tái nghiện hiệu quả',
        'Xây dựng lối sống lành mạnh, tránh xa ma túy',
      ],
      requirements: [
        'Không yêu cầu kiến thức trước',
        'Phù hợp cho mọi lứa tuổi',
        'Có kết nối internet để xem video',
        'Thời gian học linh hoạt',
      ],
      videos: [
        {
          id: '1',
          title: 'Bài 1: Giới thiệu về ma túy',
          duration: '15:30',
          thumbnail: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=400',
          isPreview: true,
        },
        {
          id: '2',
          title: 'Bài 2: Tác hại của ma túy',
          duration: '20:15',
          thumbnail: 'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=400',
          isPreview: false,
        },
        {
          id: '3',
          title: 'Bài 3: Kỹ năng từ chối ma túy',
          duration: '18:45',
          thumbnail: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=400',
          isPreview: false,
        },
      ],
    },
    {
      id: '2',
      title: 'Kỹ năng từ chối ma túy',
      description: 'Học cách từ chối khi bị rủ rê sử dụng ma túy',
      shortDescription: 'Học cách từ chối khi bị rủ rê sử dụng ma túy',
      duration: 90,
      lessons: 6,
      thumbnailUrl: 'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800',
      ageGroup: 'students',
      level: 'beginner',
      status: 'published',
      price: 0,
      isFree: true,
      enrollmentsCount: 12,
      averageRating: 4.8,
      totalRatings: 3,
    },
    {
      id: '3',
      title: 'Hỗ trợ người nghiện',
      description: 'Cách giúp đỡ người thân và bạn bè cai nghiện',
      shortDescription: 'Cách giúp đỡ người thân và bạn bè cai nghiện',
      duration: 180,
      lessons: 10,
      thumbnailUrl: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=800',
      ageGroup: 'adults',
      level: 'intermediate',
      status: 'published',
      price: 0,
      isFree: true,
      enrollmentsCount: 5,
      averageRating: 4.5,
      totalRatings: 2,
    },
    {
      id: '4',
      title: 'Phòng chống tái nghiện',
      description: 'Chiến lược phòng ngừa tái nghiện hiệu quả',
      shortDescription: 'Chiến lược phòng ngừa tái nghiện hiệu quả',
      duration: 150,
      lessons: 9,
      thumbnailUrl: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=800',
      ageGroup: 'adults',
      level: 'advanced',
      status: 'published',
      price: 0,
      isFree: true,
      enrollmentsCount: 7,
      averageRating: 4.9,
      totalRatings: 4,
    }
  ];

  const formatDuration = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours} giờ ${mins} phút`;
    }
    return `${mins} phút`;
  };

  const renderCourseItem = ({ item }) => (
    <TouchableOpacity
      style={styles.courseCard}
      onPress={() => navigation.navigate('CourseDetail', { course: item })}
      activeOpacity={0.8} // Thêm hiệu ứng nhấn
    >
      <Image
        source={{ uri: item.thumbnailUrl }}
        style={styles.courseThumbnail}
      />
      <View style={styles.courseContent}>
        <Text style={styles.courseTitle} numberOfLines={2}>{item.title}</Text>
        <Text style={styles.courseShortDescription} numberOfLines={2}>{item.shortDescription}</Text>
        
        <View style={styles.courseMetaContainer}>
          <View style={styles.metaItem}>
            <Text style={styles.metaIcon}>⏱️</Text>
            <Text style={styles.metaText}>{formatDuration(item.duration)}</Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={styles.metaIcon}>📖</Text>
            <Text style={styles.metaText}>{item.lessons} bài học</Text>
          </View>
        </View>

        <View style={styles.courseStatsContainer}>
          <View style={styles.metaItem}>
            <Text style={styles.metaIcon}>👥</Text>
            <Text style={styles.metaText}>{item.enrollmentsCount} học viên</Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={styles.metaIcon}>⭐</Text>
            <Text style={styles.metaText}>{item.averageRating}/5</Text>
          </View>
        </View>
        
        {item.isFree && (
          <View style={styles.freeBadge}>
            <Text style={styles.freeBadgeText}>MIỄN PHÍ</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#4655b9" />
      
      <HeaderBack
        title="Khóa học"
        subtitle="Học về phòng chống ma túy"
        onBack={() => navigation.goBack()}
      />

      <FlatList
        data={courses}
        renderItem={renderCourseItem}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F0F2F5', // Màu nền nhạt hơn, hiện đại hơn
  },
  listContainer: {
    padding: 15,
  },
  courseCard: {
    backgroundColor: '#FFFFFF', // Nền trắng cho thẻ khóa học
    borderRadius: 10,
    marginBottom: 15,
    overflow: 'hidden', // Quan trọng để bo tròn ảnh
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 3, // Bóng đổ rõ hơn một chút
    },
    shadowOpacity: 0.15, // Giảm độ đậm của bóng
    shadowRadius: 4.65,
    elevation: 6, // Tăng cường độ đổ bóng cho Android
  },
  courseThumbnail: {
    width: '100%',
    height: 150, // Chiều cao ảnh thumbnail cố định
    resizeMode: 'cover', // Đảm bảo ảnh hiển thị đầy đủ và không bị méo
    borderTopLeftRadius: 10, // Bo tròn góc trên
    borderTopRightRadius: 10,
  },
  courseContent: {
    padding: 15,
  },
  courseTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 8,
  },
  courseShortDescription: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 12,
    lineHeight: 20,
  },
  courseMetaContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
    borderBottomWidth: 1, // Đường kẻ phân cách
    borderBottomColor: '#EEEEEE',
    paddingBottom: 8,
  },
  courseStatsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaIcon: {
    fontSize: 14,
    marginRight: 5,
    color: '#757575', // Màu icon nhạt hơn
  },
  metaText: {
    fontSize: 13,
    color: '#424242',
    fontWeight: '500',
  },
  freeBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: '#4CAF50', // Màu xanh lá cây nổi bật
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 5,
    zIndex: 1, // Đảm bảo badge nằm trên ảnh
  },
  freeBadgeText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 12,
  },
});

export default CoursesScreen;