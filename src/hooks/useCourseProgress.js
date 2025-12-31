import { useState, useEffect, useCallback, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as courseService from '../services/courseService';
import { EnrolledCoursesContext } from '../contexts/EnrolledCoursesContext';

const useCourseProgress = (courseId) => {
  const [progress, setProgress] = useState({});
  const [complete, setComplete] = useState(false);
  const [progressLoading, setProgressLoading] = useState(true);
  const [videoCompletionState, setVideoCompletionState] = useState({});
  const { 
    markVideoCompleted, 
    getVideoCompletionState, 
    markQuizAccessed 
  } = useContext(EnrolledCoursesContext);

  const PROGRESS_CACHE_KEY = `courseProgress_${courseId}`;
  const COMPLETION_CACHE_KEY = `courseCompletion_${courseId}`;
  const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

  // Load cached progress on mount
  const loadCachedProgress = useCallback(async () => {
    try {
      const cached = await AsyncStorage.getItem(PROGRESS_CACHE_KEY);
      const cachedTimestamp = await AsyncStorage.getItem(`${PROGRESS_CACHE_KEY}_timestamp`);
      
      if (cached && cachedTimestamp) {
        const timestamp = parseInt(cachedTimestamp);
        const now = Date.now();
        
        if (now - timestamp < CACHE_DURATION) {
          const cachedProgress = JSON.parse(cached);
          
          // Handle different cached structures
          if (cachedProgress.progress) {
            setProgress(cachedProgress.progress);
            const isActuallyComplete = checkIfActuallyComplete(cachedProgress.progress);
            setComplete(isActuallyComplete);
            console.log('📱 Loaded progress from cache - isActuallyComplete:', isActuallyComplete);
          } else {
            setProgress(cachedProgress);
            const isActuallyComplete = checkIfActuallyComplete(cachedProgress);
            setComplete(isActuallyComplete);
            console.log('📱 Loaded progress from cache - isActuallyComplete:', isActuallyComplete);
          }
          
          console.log('📱 Loaded progress from cache');
          return true;
        }
      }
    } catch (error) {
      console.error('Error loading cached progress:', error);
    }
    return false;
  }, [PROGRESS_CACHE_KEY, checkIfActuallyComplete]);

  // Fetch progress from server
  const fetchProgress = useCallback(async () => {
    if (!courseId) return;

    try {
      setProgressLoading(true);
      
      // Try cache first
      const hasCache = await loadCachedProgress();
      if (hasCache) {
        setProgressLoading(false);
        return;
      }

      // Fetch from server
      const response = await courseService.getCourseProgress(courseId);
      
      // Handle 304 or null data
      if (!response || !response.data) {
        console.log('📱 Using cached progress (304)');
        setProgress({});
        setComplete(false);
        setProgressLoading(false);
        return;
      }

      const progressData = response.data || response;
      console.log('📥 Fetched fresh progress data');
      
      // Handle different response structures
      if (progressData.progress) {
        setProgress(progressData.progress);
        // Chỉ set complete = true nếu thực sự hoàn thành tất cả videos
        const isActuallyComplete = checkIfActuallyComplete(progressData.progress);
        setComplete(isActuallyComplete);
        console.log('🔍 Completion check - isActuallyComplete:', isActuallyComplete);
      } else {
        // Fallback for direct progress object
        setProgress(progressData);
        const isActuallyComplete = checkIfActuallyComplete(progressData);
        setComplete(isActuallyComplete);
        console.log('🔍 Completion check - isActuallyComplete:', isActuallyComplete);
      }

      // Cache the progress (save the full response structure)
      const now = Date.now();
      await AsyncStorage.setItem(PROGRESS_CACHE_KEY, JSON.stringify(progressData));
      await AsyncStorage.setItem(`${PROGRESS_CACHE_KEY}_timestamp`, now.toString());

    } catch (error) {
      console.error('Error fetching course progress:', error);
      
      // Try to load from cache on error
      const hasCache = await loadCachedProgress();
      if (!hasCache) {
        setProgress({});
        setComplete(false);
      }
    } finally {
      setProgressLoading(false);
    }
  }, [courseId, loadCachedProgress, PROGRESS_CACHE_KEY]);

  // Helper function to check if course is actually complete
  const checkIfActuallyComplete = useCallback((progressData) => {
    if (!progressData || !progressData.videos) return false;
    
    // Kiểm tra xem tất cả videos đã được xem chưa
    const videoIds = Object.keys(progressData.videos);
    const allVideosWatched = videoIds.every(videoId => 
      progressData.videos[videoId]?.watched === true
    );
    
    // Kiểm tra xem tất cả quizzes đã được hoàn thành chưa
    const allQuizzesPassed = videoIds.every(videoId => {
      const quizPassed = progressData.quizzes?.[videoId]?.passed === true;
      return quizPassed;
    });
    
    console.log('🔍 checkIfActuallyComplete - videoIds:', videoIds, 'allVideosWatched:', allVideosWatched, 'allQuizzesPassed:', allQuizzesPassed);
    
    // Chỉ hoàn thành khi cả video và quiz đều xong
    const isComplete = allVideosWatched && allQuizzesPassed;
    console.log('🏆 Course completion status:', isComplete);
    
    return isComplete;
  }, []);

  // Update progress
  const updateProgress = useCallback(async (videoId, watched, progress = 0) => {
    if (!courseId || !videoId || typeof videoId !== 'string') {
      console.error('updateProgress: Invalid parameters', { courseId, videoId, videoIdType: typeof videoId });
      return;
    }

    try {
      console.log(`📝 Updating progress for video ${videoId}: watched=${watched}, progress=${progress}`);

      // Update local state immediately
      const newProgress = {
        ...progress,
        videos: {
          ...progress.videos,
          [videoId]: {
            watched,
            progress,
            timestamp: new Date().toISOString()
          }
        }
      };

      setProgress(newProgress);

      // Nếu video đã xem xong, mark as completed trong context
      if (watched) {
        await markVideoCompleted(courseId, videoId);
      }

      // Check if course is now complete
      const isActuallyComplete = checkIfActuallyComplete(newProgress);
      setComplete(isActuallyComplete);
      console.log('🔍 After progress update - isActuallyComplete:', isActuallyComplete);

      // Update cache
      const now = Date.now();
      await AsyncStorage.setItem(PROGRESS_CACHE_KEY, JSON.stringify(newProgress));
      await AsyncStorage.setItem(`${PROGRESS_CACHE_KEY}_timestamp`, now.toString());

      // Send to server
      const response = await courseService.updateCourseProgress(courseId, videoId, {
        progress,
        completed: watched
      });

      console.log('✅ Progress updated successfully');
      return response;

    } catch (error) {
      console.error('❌ Error updating progress:', error);
      throw error;
    }
  }, [courseId, progress, PROGRESS_CACHE_KEY, checkIfActuallyComplete, markVideoCompleted]);

  // Update quiz completion specifically
  const updateQuizCompletion = useCallback(async (videoId, passed) => {
    if (!courseId || !videoId || typeof videoId !== 'string') {
      console.error('updateQuizCompletion: Invalid parameters', { courseId, videoId, videoIdType: typeof videoId });
      return;
    }

    try {
      console.log(`📝 Updating quiz completion for video ${videoId}: passed=${passed}`);

      // Update local state immediately
      const newProgress = {
        ...progress,
        quizzes: {
          ...progress.quizzes,
          [videoId]: {
            passed,
            timestamp: new Date().toISOString()
          }
        }
      };

      setProgress(newProgress);

      // Check if course is now complete
      const isActuallyComplete = checkIfActuallyComplete(newProgress);
      setComplete(isActuallyComplete);
      console.log('🔍 After quiz completion - isActuallyComplete:', isActuallyComplete);

      // Update cache
      const now = Date.now();
      await AsyncStorage.setItem(PROGRESS_CACHE_KEY, JSON.stringify(newProgress));
      await AsyncStorage.setItem(`${PROGRESS_CACHE_KEY}_timestamp`, now.toString());

      // Send to server
      const response = await courseService.updateCourseProgress(courseId, videoId, {
        quizPassed: passed
      });

      console.log('✅ Quiz completion updated successfully');
      return response;

    } catch (error) {
      console.error('❌ Error updating quiz completion:', error);
      throw error;
    }
  }, [courseId, progress, PROGRESS_CACHE_KEY, checkIfActuallyComplete]);

  // Helper functions
  const isVideoWatched = useCallback((videoId) => {
    if (!videoId || !progress.videos) return false;
    return progress.videos[videoId]?.watched || false;
  }, [progress]);

  const isQuizPassed = useCallback((videoId) => {
    if (!videoId || !progress.quizzes) return false;
    return progress.quizzes[videoId]?.passed || false;
  }, [progress]);

  const getVideoProgress = useCallback((videoId) => {
    if (!videoId || !progress.videos) return 0;
    return progress.videos[videoId]?.progress || 0;
  }, [progress]);

  const getNextIncompleteVideoIndex = useCallback((videos) => {
    if (!Array.isArray(videos) || !progress.videos) return 0;
    
    for (let i = 0; i < videos.length; i++) {
      const video = videos[i];
      if (!progress.videos[video._id]?.watched) {
        return i;
      }
    }
    return videos.length - 1; // All completed, return last video
  }, [progress]);

  const canAccessVideo = useCallback((videoIndex, videos) => {
    if (!Array.isArray(videos) || videoIndex === 0) return true;
    
    // Check if previous video is watched
    const previousVideo = videos[videoIndex - 1];
    return previousVideo ? isVideoWatched(previousVideo._id) : true;
  }, [isVideoWatched]);

  const getOverallProgress = useCallback((videos) => {
    if (!Array.isArray(videos) || videos.length === 0) return 0;
    
    const watchedCount = videos.reduce((count, video) => {
      return count + (isVideoWatched(video._id) ? 1 : 0);
    }, 0);
    
    return Math.floor((watchedCount / videos.length) * 100);
  }, [isVideoWatched]);

  // Should show quiz instead of video?
  const shouldShowQuiz = useCallback((videoId) => {
    // Kiểm tra xem video đã được xem chưa
    const isVideoWatched = progress.videos?.[videoId]?.watched === true;
    
    // Kiểm tra xem quiz đã được truy cập chưa
    const completionState = getVideoCompletionState(courseId, videoId);
    const quizNotAccessed = !completionState.quizAccessed;
    
    // Hiển thị quiz nếu video đã xem và quiz chưa được truy cập
    const shouldShow = isVideoWatched && quizNotAccessed;
    
    console.log(`🔍 shouldShowQuiz(${videoId}): ${shouldShow} (videoWatched: ${isVideoWatched}, quizNotAccessed: ${quizNotAccessed})`);
    
    return shouldShow;
  }, [courseId, progress, getVideoCompletionState]);

  // Mark quiz as accessed (only when passed)
  const accessQuiz = useCallback(async (videoId) => {
    if (!courseId || !videoId || typeof videoId !== 'string') {
      console.error('accessQuiz: Invalid parameters', { courseId, videoId, videoIdType: typeof videoId });
      return;
    }
    
    await markQuizAccessed(courseId, videoId);
  }, [courseId, markQuizAccessed]);

  // Reset quiz access (when failed, allow retry)
  const resetQuizAccess = useCallback(async (videoId) => {
    if (!courseId || !videoId || typeof videoId !== 'string') {
      console.error('resetQuizAccess: Invalid parameters', { courseId, videoId, videoIdType: typeof videoId });
      return;
    }
    
    try {
      const newState = {
        ...videoCompletionState,
        [courseId]: {
          ...videoCompletionState[courseId],
          [videoId]: {
            ...videoCompletionState[courseId]?.[videoId],
            quizAccessed: false, // Reset to allow retry
          }
        }
      };
      
      setVideoCompletionState(newState);
      await AsyncStorage.setItem(COMPLETION_CACHE_KEY, JSON.stringify(newState));
      
      console.log(`Reset quiz access for video ${videoId} in course ${courseId}`);
    } catch (error) {
      console.error('Error resetting quiz access:', error);
    }
  }, [courseId, videoCompletionState, COMPLETION_CACHE_KEY]);

  // Clear progress cache
  const clearProgressCache = useCallback(async () => {
    try {
      await AsyncStorage.removeItem(PROGRESS_CACHE_KEY);
      await AsyncStorage.removeItem(`${PROGRESS_CACHE_KEY}_timestamp`);
      console.log('Cleared progress cache for course:', courseId);
    } catch (error) {
      console.error('Error clearing progress cache:', error);
    }
  }, [PROGRESS_CACHE_KEY, courseId]);

  // Clean up invalid progress entries (for debugging)
  const cleanupInvalidEntries = useCallback(async () => {
    try {
      console.log('Cleaning up invalid progress entries...');
      
      // Clear any entries with [object Object] keys
      const invalidKeys = ['[object Object]', 'undefined', 'null'];
      
      for (const invalidKey of invalidKeys) {
        try {
          const response = await courseService.updateCourseProgress(courseId, invalidKey, {
            progress: 0,
            completed: false,
            _cleanup: true
          });
          console.log(`Cleaned up invalid key: ${invalidKey}`);
        } catch (error) {
          // Key might not exist, that's okay
          console.log(`Invalid key ${invalidKey} not found (good)`);
        }
      }
      
      // Refresh progress after cleanup
      await fetchProgress();
      
    } catch (error) {
      console.error('Error cleaning up invalid entries:', error);
    }
  }, [courseId, fetchProgress]);

  // Reset course progress (for retake functionality)
  const resetCourseProgress = useCallback(async () => {
    try {
      setProgress({});
      setComplete(false);
      await clearProgressCache();
      console.log('🔄 Course progress reset');
    } catch (error) {
      console.error('❌ Error resetting course progress:', error);
    }
  }, [clearProgressCache]);

  // Fetch progress on mount and when courseId changes
  useEffect(() => {
    fetchProgress();
  }, [fetchProgress]);

  return {
    progress,
    complete,
    progressLoading,
    
    // Actions
    updateProgress,
    updateQuizCompletion,
    fetchProgress,
    clearProgressCache,
    cleanupInvalidEntries,
    resetCourseProgress,
    
    // Helper functions
    isVideoWatched,
    isQuizPassed,
    getVideoProgress,
    getNextIncompleteVideoIndex,
    canAccessVideo,
    getOverallProgress,
    
    // Quiz-related
    shouldShowQuiz,
    accessQuiz,
    resetQuizAccess,
  };
};

export default useCourseProgress; 