import React, { createContext, useState, useEffect, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axiosInstance from '../utils/axiosInstance';
import { AuthContext } from './AuthContext';

export const EnrolledCoursesProvider = ({ children }) => {
  const { isAuthenticated, user, loading: authLoading } = useContext(AuthContext);
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [lastFetchTime, setLastFetchTime] = useState(0);
  const [videoCompletionState, setVideoCompletionState] = useState({});
  
  const CACHE_DURATION = 5 * 60 * 1000; // 5 phút
  const CACHE_KEY = 'enrolledCourses';
  const COMPLETION_CACHE_KEY = 'videoCompletionState';

  // Load cached data on mount
  const loadCachedData = async () => {
    try {
      const cachedCourses = await AsyncStorage.getItem(CACHE_KEY);
      const cachedTimestamp = await AsyncStorage.getItem(`${CACHE_KEY}_timestamp`);
      const cachedCompletion = await AsyncStorage.getItem(COMPLETION_CACHE_KEY);
      
      if (cachedCourses && cachedTimestamp) {
        const timestamp = parseInt(cachedTimestamp);
        const now = Date.now();
        
        if (now - timestamp < CACHE_DURATION) {
          setEnrolledCourses(JSON.parse(cachedCourses));
          setLastFetchTime(timestamp);
        }
      }
      
      if (cachedCompletion) {
        setVideoCompletionState(JSON.parse(cachedCompletion));
      }
    } catch (error) {
      console.error('Error loading cached data:', error);
    }
  };

  const fetchEnrolledCourses = async (force = false) => {
    const token = await AsyncStorage.getItem('accessToken');
    if (!token) {
      setLoading(false);
      setEnrolledCourses([]);
      await AsyncStorage.removeItem(CACHE_KEY);
      await AsyncStorage.removeItem(`${CACHE_KEY}_timestamp`);
      return;
    }

    const now = Date.now();
    if (!force && now - lastFetchTime < CACHE_DURATION) {
      return;
    }

    try {
      setLoading(true);
      const res = await axiosInstance.get('/course/user/enrolled-courses');
      
      // Handle 304 Not Modified - keep current data
      if (res.status === 304 || !res.data) {
        console.log('📱 Using cached courses (304)');
        setLoading(false);
        return;
      }
      
      const courses = Array.isArray(res.data) ? res.data.filter(Boolean) : [];
      setEnrolledCourses(courses);
      setLastFetchTime(now);
      
      // Cache the data
      await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(courses));
      await AsyncStorage.setItem(`${CACHE_KEY}_timestamp`, now.toString());
      
    } catch (error) {
      console.error('Error fetching enrolled courses:', error);
      
      if (error.response?.status === 401) {
        // Unauthorized - clear auth data
        setEnrolledCourses([]);
        await AsyncStorage.removeItem('accessToken');
        await AsyncStorage.removeItem('refreshToken');
        await AsyncStorage.removeItem(CACHE_KEY);
        await AsyncStorage.removeItem(`${CACHE_KEY}_timestamp`);
      } else {
        // Network error - try to load from cache
        try {
          const cachedCourses = await AsyncStorage.getItem(CACHE_KEY);
          if (cachedCourses) {
            setEnrolledCourses(JSON.parse(cachedCourses));
            console.log('📱 Using cached courses (network error)');
          }
        } catch (cacheError) {
          console.error('Error loading from cache:', cacheError);
          setEnrolledCourses([]);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  // Track video completion state
  const markVideoCompleted = async (courseId, videoId) => {
    if (!courseId || !videoId || typeof videoId !== 'string') {
      console.error('markVideoCompleted: Invalid parameters', { courseId, videoId, videoIdType: typeof videoId });
      return;
    }
    
    try {
      const newState = {
        ...videoCompletionState,
        [courseId]: {
          ...videoCompletionState[courseId],
          [videoId]: {
            completed: true,
            completedAt: new Date().toISOString(),
            canAccessQuiz: true,
          }
        }
      };
      
      setVideoCompletionState(newState);
      await AsyncStorage.setItem(COMPLETION_CACHE_KEY, JSON.stringify(newState));
      
      console.log(`Marked video ${videoId} in course ${courseId} as completed`);
    } catch (error) {
      console.error('Error marking video as completed:', error);
    }
  };

  // Check if video is completed and can access quiz
  const getVideoCompletionState = (courseId, videoId) => {
    return videoCompletionState[courseId]?.[videoId] || {
      completed: false,
      canAccessQuiz: false,
    };
  };

  // Mark quiz as accessed
  const markQuizAccessed = async (courseId, videoId) => {
    if (!courseId || !videoId || typeof videoId !== 'string') {
      console.error('markQuizAccessed: Invalid parameters', { courseId, videoId, videoIdType: typeof videoId });
      return;
    }
    
    try {
      const newState = {
        ...videoCompletionState,
        [courseId]: {
          ...videoCompletionState[courseId],
          [videoId]: {
            ...videoCompletionState[courseId]?.[videoId],
            quizAccessed: true,
            quizAccessedAt: new Date().toISOString(),
          }
        }
      };
      
      setVideoCompletionState(newState);
      await AsyncStorage.setItem(COMPLETION_CACHE_KEY, JSON.stringify(newState));
      
      console.log(`Marked quiz accessed for video ${videoId} in course ${courseId}`);
    } catch (error) {
      console.error('Error marking quiz as accessed:', error);
    }
  };

  const refreshEnrolledCourses = async () => {
    await fetchEnrolledCourses(true);
  };

  // Clear cache on user logout
  useEffect(() => {
    if (!isAuthenticated) {
      AsyncStorage.removeItem(CACHE_KEY);
      AsyncStorage.removeItem(`${CACHE_KEY}_timestamp`);
      AsyncStorage.removeItem(COMPLETION_CACHE_KEY);
      setVideoCompletionState({});
    }
  }, [isAuthenticated]);

  // Load cached data on mount
  useEffect(() => {
    loadCachedData();
  }, []);

  useEffect(() => {
    if (authLoading === false) {
      if (isAuthenticated && user?._id) {
        fetchEnrolledCourses(true);
      } else {
        setEnrolledCourses([]);
      }
    }
  }, [isAuthenticated, authLoading, user?._id]);

  return (
    <EnrolledCoursesContext.Provider value={{ 
      enrolledCourses, 
      loading, 
      fetchEnrolledCourses,
      refreshEnrolledCourses,
      // Video completion tracking
      markVideoCompleted,
      getVideoCompletionState,
      markQuizAccessed,
      videoCompletionState,
    }}>
      {children}
    </EnrolledCoursesContext.Provider>
  );
};

export const EnrolledCoursesContext = createContext();