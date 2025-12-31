import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  Dimensions,
  Animated,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import HeaderBack from '../components/HeaderBack';
import { getBlogs } from '../services/blogService';

const { width, height } = Dimensions.get('window');

const BlogScreen = ({ navigation }) => {
  const [fadeAnim] = useState(new Animated.Value(0));
  const [slideAnim] = useState(new Animated.Value(50));

  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        setLoading(true);
        const data = await getBlogs();
        setBlogs(data);
        setError(null);
      } catch (err) {
        setError('Không thể tải blog.');
      } finally {
        setLoading(false);
      }
    };
    fetchBlogs();
  }, []);

  // Sau khi đã có blogs (dữ liệu từ API)
  const allCategories = [
    'Tất cả',
    ...Array.from(new Set(blogs.map(post => post.category).filter(Boolean)))
  ];

  // State cho category
  const [selectedCategory, setSelectedCategory] = useState('Tất cả');

  // Filter blog theo category
  const filteredPosts = selectedCategory === 'Tất cả'
    ? blogs
    : blogs.filter(post => post.category === selectedCategory);

  // Render nút filter
  const renderCategoryButton = (category) => (
    <TouchableOpacity
      key={category}
      style={[
        styles.categoryButton,
        selectedCategory === category && styles.categoryButtonActive,
      ]}
      onPress={() => setSelectedCategory(category)}
    >
      <Text style={[
        styles.categoryButtonText,
        selectedCategory === category && styles.categoryButtonTextActive,
      ]}>
        {category}
      </Text>
    </TouchableOpacity>
  );

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const renderBlogCard = (post, index) => (
    <Animated.View
      key={post._id}
      style={[
        styles.blogCard,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      <TouchableOpacity 
        style={styles.blogCardTouch}
        onPress={() => navigation.navigate('BlogDetail', { id: post._id })}
        activeOpacity={0.8}
      >
        <View style={styles.blogImageContainer}>
          <Image 
            source={{ uri: post.featuredImageUrl }} 
            style={styles.blogImage}
            resizeMode="cover"
          />
          <View style={styles.blogOverlay}>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryBadgeText}>{post.category}</Text>
            </View>
          </View>
        </View>
        
        <View style={styles.blogContent}>
          <Text style={styles.blogTitle} numberOfLines={2}>
            {post.title}
          </Text>
          <Text style={styles.blogExcerpt} numberOfLines={3}>
            {post.content.replace(/<[^>]+>/g, '').slice(0, 120)}...
          </Text>
          
          <View style={styles.blogMeta}>
            <View style={styles.blogMetaItem}>
              <Ionicons name="person-outline" size={14} color="#666" />
              <Text style={styles.blogMetaText}>{post.author || 'Chuyên gia'}</Text>
            </View>
            <View style={styles.blogMetaItem}>
              <Ionicons name="calendar-outline" size={14} color="#666" />
              <Text style={styles.blogMetaText}>{formatDate(post.publishDate)}</Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#4655b9" />
      
      {/* Header */}
      <HeaderBack
        title="Blog & Tin tức"
        subtitle="Cập nhật tin tức và kiến thức về phòng chống ma túy"
        onBack={() => navigation.goBack()}
       
      />

      {loading ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text>Đang tải...</Text>
        </View>
      ) : error ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text>{error}</Text>
        </View>
      ) : (
        <ScrollView 
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          bounces={true}
        >
          {/* Categories */}
          <View style={styles.categoriesContainer}>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoriesScroll}
            >
              {allCategories.map(category => renderCategoryButton(category))}
            </ScrollView>
          </View>

          {/* Blog Posts */}
          <View style={styles.blogContainer}>
            {filteredPosts.map((post, index) => renderBlogCard(post, index))}
          </View>
        </ScrollView>
      )}
    </View>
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
  categoriesContainer: {
    backgroundColor: '#fff',
    paddingVertical: 15,
    marginBottom: 10,
  },
  categoriesScroll: {
    paddingHorizontal: 20,
  },
  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 10,
    backgroundColor: '#fff',
  },
  categoryButtonActive: {
    backgroundColor: '#cccccc',
  },
  categoryButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  categoryButtonTextActive: {
    color: '#fff',
  },
  blogContainer: {
    padding: 10,
  },
  blogCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
    overflow: 'hidden',
  },
  blogCardTouch: {
    flex: 1,
  },
  blogImageContainer: {
    height: 200,
    position: 'relative',
  },
  blogImage: {
    width: '100%',
    height: '100%',
  },
  blogOverlay: {
    position: 'absolute',
    top: 15,
    left: 15,
  },
  categoryBadge: {
    backgroundColor: 'rgba(89, 102, 192, 0.9)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  categoryBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  blogContent: {
    padding: 20,
  },
  blogTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
    lineHeight: 24,
  },
  blogExcerpt: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 15,
  },
  blogMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  blogMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  blogMetaText: {
    fontSize: 12,
    color: '#666',
  },
});

export default BlogScreen; 