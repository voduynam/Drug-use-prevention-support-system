import React, { useEffect, useState, useContext, useCallback } from 'react';
import { View, Text, FlatList, TextInput, TouchableOpacity, ActivityIndicator, Modal, SafeAreaView } from 'react-native';
import axiosInstance from '../utils/axiosInstance';
import { EnrolledCoursesContext } from '../contexts/EnrolledCoursesContext';
import CourseCard from '../components/CourseCard';
import CourseFilterModal from '../components/CourseFilterModal';
import HeaderBack from '../components/HeaderBack';

const PAGE_SIZE = 10;

const defaultFilters = {
  category: null,
  level: null,
  sort: '-createdAt'
};

const CourseListScreen = ({ navigation }) => {
  const { enrolledCourses, refreshEnrolledCourses, loading: enrolledCoursesLoading } = useContext(EnrolledCoursesContext);

  const [courses, setCourses] = useState([]);
  const [filters, setFilters] = useState(defaultFilters);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Progress của từng course đã enroll
  const [progressMap, setProgressMap] = useState({});

  // Fetch course list API
  const fetchCourses = useCallback(async (reset = false) => {
    setLoading(true);
    try {
      const params = {
        ...filters,
        page: reset ? 1 : page,
        limit: PAGE_SIZE,
        ...(searchTerm ? { search: searchTerm } : {}),
      };
      const res = await axiosInstance.get('/course', { params });
      setTotal(res.data?.meta?.totalItems || 0);
      if (reset) {
        setCourses(res.data.data || []);
        setPage(1);
      } else {
        setCourses(prev => [...prev, ...(res.data.data || [])]);
      }
    } catch (err) {
      console.error('Error fetching courses:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [filters, page, searchTerm]);

  // Fetch course progress
  const fetchProgress = useCallback(async () => {
    if (!enrolledCourses || enrolledCourses.length === 0) {
      setProgressMap({});
      return;
    }
    console.log('📱 Fetching progress for', enrolledCourses.length, 'enrolled courses');
    try {
      const progressResult = {};
      await Promise.all(enrolledCourses.map(async (c) => {
        try {
          const res = await axiosInstance.get(`/course/${c._id}/progress`);
          progressResult[c._id] = res.data;
        } catch (err) {
          console.error(`Error fetching progress for course ${c._id}:`, err);
        }
      }));
      setProgressMap(progressResult);
      console.log('📱 Progress fetched for courses:', Object.keys(progressResult));
    } catch (err) {
      console.error('Error fetching progress:', err);
    }
  }, [enrolledCourses]);

  useEffect(() => { fetchCourses(true); }, [filters, searchTerm]);
  
  // Fetch progress ngay khi có enrolledCourses và không đang loading
  useEffect(() => { 
    if (!enrolledCoursesLoading) {
      fetchProgress(); 
    }
  }, [enrolledCourses, enrolledCoursesLoading]);

  // Load more (paging)
  const handleLoadMore = () => {
    if (courses.length < total && !loading) {
      setPage(prev => prev + 1);
    }
  };

  useEffect(() => {
    if (page !== 1) fetchCourses();
  }, [page]);

  // Refresh pull to refresh
  const handleRefresh = async () => {
    setRefreshing(true);
    await Promise.all([
      fetchCourses(true),
      refreshEnrolledCourses()
    ]);
    setRefreshing(false);
  };

  // Handler chọn filter
  const onFilterApply = (newFilters) => {
    setShowFilterModal(false);
    setFilters(newFilters);
  };

  const handleEnrollOrContinue = (courseId, enrolled, completed) => {
    console.log("enrolled", enrolled);
    if (enrolled) {
      // Navigate to learning mode
      navigation.navigate('CourseDetail', { courseId });
    } else {
      // Navigate to enrollment mode  
      navigation.navigate('CourseEnroll', { courseId });
    }
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <HeaderBack title="Tất cả khóa học" onBack={() => navigation.goBack()} />
      {/* Search bar + filter */}
      <View style={{ flexDirection: 'row', padding: 10, backgroundColor: '#fff' }}>
        <TextInput
          style={{ flex: 1, borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 10 }}
          placeholder="Tìm kiếm khóa học"
          value={searchTerm}
          onChangeText={setSearchTerm}
          onSubmitEditing={() => fetchCourses(true)}
        />
        <TouchableOpacity onPress={() => setShowFilterModal(true)} style={{ marginLeft: 8, justifyContent: 'center' }}>
          <Text style={{ fontWeight: 'bold', color: '#2563eb' }}>Bộ lọc</Text>
        </TouchableOpacity>
      </View>
      
      {/* Hiển thị loading state cho enrolled courses nếu cần */}
      {enrolledCoursesLoading && (
        <View style={{ padding: 10, backgroundColor: '#f0f0f0' }}>
          <Text style={{ textAlign: 'center', color: '#666' }}>Đang tải thông tin khóa học đã đăng ký...</Text>
        </View>
      )}
      
      {/* Modal filter */}
      <CourseFilterModal
        visible={showFilterModal}
        onClose={() => setShowFilterModal(false)}
        filters={filters}
        onApply={onFilterApply}
      />
      {/* Danh sách course */}
      {loading && courses.length === 0 ? (
        <ActivityIndicator size="large" style={{ marginTop: 30 }} />
      ) : (
        <FlatList
          data={courses}
          keyExtractor={item => item._id}
          renderItem={({ item }) => (
            <CourseCard
              course={item}
              progress={progressMap[item._id]}
              enrolled={!!enrolledCourses.find(c => c._id === item._id)}
              onPress={() => handleEnrollOrContinue(
                item._id,
                !!enrolledCourses.find(c => c._id === item._id),
                progressMap[item._id]?.complete
              )}
            />
          )}
          contentContainerStyle={{ paddingBottom: 16 }}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5}
          refreshing={refreshing}
          onRefresh={handleRefresh}
          ListFooterComponent={loading && courses.length > 0 ? <ActivityIndicator /> : null}
        />
      )}
    </SafeAreaView>
  );
};

export default CourseListScreen;
