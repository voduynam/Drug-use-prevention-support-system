import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Animated,
  ImageBackground,
  StatusBar,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Linking } from 'react-native';
import HeaderBack from '../components/HeaderBack';

const { width, height } = Dimensions.get('window');

const HomeScreen = ({ navigation }) => {
  const [fadeAnim] = useState(new Animated.Value(0));
  const [slideAnim] = useState(new Animated.Value(50));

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

  const quickActions = [
    {
      title: 'Khóa học',
      description: 'Tìm hiểu về phòng tránh ma túy',
      icon: 'book',
      colors: ['#4CAF50', '#45A049'],
      screen: 'Courses',
    },
    {
      title: 'Tư vấn',
      description: 'Kết nối chuyên gia hỗ trợ',
      icon: 'chatbubbles',
      colors: ['#2196F3', '#1976D2'],
      screen: 'Consultations',
    },
    {
      title: 'Blog',
      description: 'Tin tức & thông báo mới',
      icon: 'alert-circle',
      colors: ['#FF5722', '#E64A19'],
      screen: 'Blog',
    },
    {
      title: 'Khảo sát',
      description: 'Đánh giá nhận thức hiện tại',
      icon: 'clipboard',
      colors: ['#9C27B0', '#7B1FA2'],
      screen: 'Surveys',
    },
  ];

  const stats = [
    { number: '10+', label: 'Khóa học', icon: 'book-outline', color: '#4CAF50' },
    { number: '15+', label: 'Chuyên gia', icon: 'people-outline', color: '#2196F3' },
    { number: '1,200+', label: 'Người dùng', icon: 'heart-outline', color: '#FF5722' },
    { number: '98%', label: 'Hài lòng', icon: 'star-outline', color: '#9C27B0' },
  ];

  const renderActionCard = (item, index) => (
    <Animated.View
      key={index}
      style={[
        styles.actionCard,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      <TouchableOpacity
        style={styles.actionCardTouch}
        onPress={() => navigation.navigate(item.screen)}
        activeOpacity={0.8}
      >
        <LinearGradient
          colors={item.colors}
          style={styles.actionCardGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.actionCardContent}>
            <View style={styles.iconContainer}>
              <Ionicons name={item.icon} size={28} color="#fff" />
            </View>
            <Text style={styles.actionCardTitle}>{item.title}</Text>
            <Text style={styles.actionCardDesc}>{item.description}</Text>
            <View style={styles.arrowContainer}>
              <Ionicons name="arrow-forward" size={16} color="#fff" />
            </View>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#4655b9" />

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        bounces={true}
      >
        {/* Header Banner */}
        <LinearGradient
          colors={['#7e88ce', '#6b77c7', '#5966c0']}
          style={styles.headerBanner}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.headerOverlay}>
            <SafeAreaView style={styles.headerContent}>
              <Animated.View
                style={[
                  styles.headerTextContainer,
                  {
                    opacity: fadeAnim,
                    transform: [{ translateY: slideAnim }],
                  },
                ]}
              >
                <View style={styles.shieldContainer}>
                  <Ionicons name="shield-checkmark" size={48} color="#fff" />
                </View>

                <Text style={styles.headerTitle}>Chào mừng bạn đến với</Text>
                <Text style={styles.headerSubtitle}>
                  Ứng dụng phòng chống ma túy
                </Text>
                <Text style={styles.headerMission}>
                  Vì một cộng đồng khỏe mạnh, an toàn và không ma túy
                </Text>

                <View style={styles.badgeContainer}>
                  <View style={styles.badge}>
                    <Ionicons name="medal" size={16} color="#FFC107" />
                    <Text style={styles.badgeText}>Chứng nhận chất lượng</Text>
                  </View>
                  <View style={styles.badge}>
                    <Ionicons name="trending-up" size={16} color="#4CAF50" />
                    <Text style={styles.badgeText}>Hiệu quả cao</Text>
                  </View>
                </View>
              </Animated.View>
            </SafeAreaView>
          </View>
        </LinearGradient>

        <View style={styles.contentContainer}>

          {/* Quick Actions */}
          <View style={styles.section}>
            {/* <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Tính năng nổi bật</Text>
              <TouchableOpacity style={styles.seeAllButton}>
                <Text style={styles.seeAllText}>Xem tất cả</Text>
                <Ionicons name="arrow-forward" size={16} color="#1976D2" />
              </TouchableOpacity>
            </View> */}

            <View style={styles.actionsContainer}>
              {/* Row 1 */}
              <View style={styles.actionsRow}>
                {quickActions.slice(0, 2).map((item, index) => renderActionCard(item, index))}
              </View>
              {/* Row 2 */}
              <View style={styles.actionsRow}>
                {quickActions.slice(2, 4).map((item, index) => renderActionCard(item, index + 2))}
              </View>
            </View>
          </View>

          {/* Statistics */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Thống kê cộng đồng</Text>
            <View style={styles.statsContainer}>
              {stats.map((stat, index) => (
                <Animated.View
                  key={index}
                  style={[
                    styles.statCard,
                    {
                      opacity: fadeAnim,
                      transform: [{ scale: fadeAnim }],
                    },
                  ]}
                >
                  <TouchableOpacity style={styles.statCardTouch} activeOpacity={0.8}>
                    <View style={styles.statCardContent}>
                      <View style={[styles.statIconContainer, { backgroundColor: stat.color + '20' }]}>
                        <Ionicons name={stat.icon} size={28} color={stat.color} />
                      </View>
                      <Text style={styles.statCardNumber}>{stat.number}</Text>
                      <Text style={styles.statCardLabel}>{stat.label}</Text>
                    </View>
                  </TouchableOpacity>
                </Animated.View>
              ))}
            </View>
          </View>

          {/* Call to Action */}
          <LinearGradient
            colors={['#1565C0', '#7B1FA2']}
            style={styles.ctaSection}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Text style={styles.ctaTitle}>
              Bắt đầu hành trình của bạn ngay hôm nay
            </Text>
            <Text style={styles.ctaSubtitle}>
              Tham gia cộng đồng và cùng nhau xây dựng môi trường sống an toàn
            </Text>
            <View style={styles.ctaButtons}>
              <TouchableOpacity
                style={styles.ctaButton}
                onPress={() => navigation.navigate('Courses')}
              >
                <Text style={styles.ctaButtonText}>Tham gia khóa học</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.ctaButton, styles.ctaButtonSecondary]}
                onPress={() => navigation.navigate('Consultations')}
              >
                <Text style={[styles.ctaButtonText, styles.ctaButtonSecondaryText]}>
                  Tư vấn miễn phí
                </Text>
              </TouchableOpacity>
            </View>
          </LinearGradient>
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
  scrollView: {
    flex: 1,
  },
  headerBanner: {
    height: height * 0.45,
    position: 'relative',
  },
  headerOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.1)',
  },
  headerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  headerTextContainer: {
    alignItems: 'center',
  },
  shieldContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 24,
    color: '#fff',
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 20,
    color: '#FFF59D',
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 16,
  },
  headerMission: {
    fontSize: 16,
    color: '#E3F2FD',
    textAlign: 'center',
    paddingHorizontal: 20,
    marginBottom: 24,
    lineHeight: 22,
  },
  badgeContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  badgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
  },
  contentContainer: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    marginTop: -20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,

  },
  emergencySection: {
    backgroundColor: '#FFEBEE',
    margin: 10,
    padding: 10,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#FFCDD2',
  },
  emergencyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 8,
  },
  emergencyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#C62828',
  },
  emergencyCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  emergencyInfo: {
    flex: 1,
  },
  emergencyName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  emergencyAvailable: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  emergencyContact: {
    alignItems: 'flex-end',
  },
  emergencyNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#D32F2F',
  },
  callButton: {
    marginTop: 4,
  },
  callButtonText: {
    color: '#D32F2F',
    fontSize: 14,
    fontWeight: '500',
  },
  section: {
    backgroundColor: '#fff',
    margin: 20,
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20
  },
  seeAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  seeAllText: {
    color: '#1976D2',
    fontSize: 14,
    fontWeight: '500',
  },
  actionsContainer: {
    marginTop: 10,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  actionCard: {
    width: (width - 100) / 2,
    marginBottom: 1,
  },
  actionCardTouch: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  actionCardGradient: {
    height: 160,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionCardContent: {
    alignItems: 'center',
    padding: 16,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  actionCardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    // marginBottom: 8,
  },
  actionCardDesc: {
    fontSize: 12,
    color: '#E3F2FD',
    textAlign: 'center',
    // marginBottom: 12,
  },
  arrowContainer: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  statCard: {
    width: (width - 100) / 2,
    marginBottom: 16,
  },
  statCardTouch: {
    borderRadius: 16,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statCardContent: {
    alignItems: 'center',
    padding: 20,
    height: 140,
    justifyContent: 'center',
  },
  statIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  statCardNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 8,
  },
  statCardLabel: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  ctaSection: {
    margin: 20,
    padding: 32,
    borderRadius: 16,
    alignItems: 'center',
  },
  ctaTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 12,
  },
  ctaSubtitle: {
    fontSize: 16,
    color: '#E3F2FD',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  ctaButtons: {
    flexDirection: 'row',
    gap: 12,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  ctaButton: {
    backgroundColor: '#fff',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
    minWidth: 140,
    alignItems: 'center',
  },
  ctaButtonSecondary: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderWidth: 1,
    borderColor: '#fff',
  },
  ctaButtonText: {
    color: '#1565C0',
    fontSize: 14,
    fontWeight: '600',
  },
  ctaButtonSecondaryText: {
    color: '#fff',
  },
});

export default HomeScreen;