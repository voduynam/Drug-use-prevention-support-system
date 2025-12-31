import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Text,
  ActivityIndicator,
  Alert,
} from 'react-native';
import YoutubePlayer from 'react-native-youtube-iframe';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

const VideoPlayer = ({ videoId, onComplete, onForceReplay, isCompleted }) => {

  const [isLoading, setIsLoading] = useState(true);
  const [hasCompleted, setHasCompleted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playerReady, setPlayerReady] = useState(false);
  const [progress, setProgress] = useState(0);
  const [canProceed, setCanProceed] = useState(false);
  const [lastTime, setLastTime] = useState(0);

  const playerRef = useRef(null);
  const progressInterval = useRef(null);

  const getYouTubeVideoId = (input) => {
    if (!input) {
      console.warn('VideoPlayer: No video input provided');
      return null;
    }
    
    if (typeof input === 'string' && input.length === 11 && !input.includes('http')) {
      return input;
    }
    
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = input.match(regExp);
    const extractedId = match && match[2].length === 11 ? match[2] : input;
    
    // console.log('VideoPlayer: Extracted YouTube ID:', extractedId);
    return extractedId;
  };

  const youtubeVideoId = getYouTubeVideoId(videoId);

  // Anti-skip progress tracking
  const trackProgress = useCallback(async () => {
    if (!playerRef.current || !playerReady || !isPlaying) return;

    try {
      const currentVideoTime = await playerRef.current.getCurrentTime();
      const videoDuration = await playerRef.current.getDuration();

      if (videoDuration > 0) {
        // Anti-skip logic: chỉ cho phép tua tối đa 2 giây
        if (!isCompleted && currentVideoTime - lastTime > 2) {
          playerRef.current.seekTo(lastTime, true);
          Alert.alert('Thông báo', 'Không được tua video để vượt bài!');
          return;
        }

        // Update lastTime để track progress liên tục
        setLastTime(currentVideoTime);
        setCurrentTime(currentVideoTime);
        setDuration(videoDuration);

        // Tính progress dựa trên currentTime thực tế
        const currentProgress = (currentVideoTime / videoDuration) * 100;
        setProgress(currentProgress);

        // Cho phép làm quiz khi xem >= 70%
        if (currentProgress >= 70 && !canProceed) {
          setCanProceed(true);
        }

        // Mark completed khi xem >= 90%
        if (currentProgress >= 90 && !hasCompleted) {
          setHasCompleted(true);
          onComplete && onComplete();
        }
      }
    } catch (error) {
      console.error('Error tracking progress:', error);
    }
  }, [playerReady, isPlaying, lastTime, isCompleted, canProceed, hasCompleted]);

  // Start/stop progress tracking
  useEffect(() => {
    if (isPlaying && playerReady) {
      progressInterval.current = setInterval(trackProgress, 1000);
    } else {
      if (progressInterval.current) {
        clearInterval(progressInterval.current);
        progressInterval.current = null;
      }
    }

    return () => {
      if (progressInterval.current) {
        clearInterval(progressInterval.current);
      }
    };
  }, [isPlaying, playerReady, trackProgress]);

  const onStateChange = useCallback((state) => {
    console.log('YouTube player state:', state);
    
    switch (state) {
      case 'playing':
        setIsPlaying(true);
        setIsLoading(false);
        break;
      case 'paused':
        setIsPlaying(false);
        break;
      case 'ended':
        setIsPlaying(false);
        if (!hasCompleted) {
          setHasCompleted(true);
          setCanProceed(true);
          onComplete && onComplete();
        }
        break;
      case 'buffering':
        setIsLoading(true);
        break;
      case 'cued':
      case 'unstarted':
        setIsLoading(false);
        setIsPlaying(false);
        break;
    }
  }, [hasCompleted]);

  const onPlayerReady = useCallback(() => {
    setPlayerReady(true);
    setIsLoading(false);
  }, []);

  const formatTime = (sec) => {
    if (!sec || sec < 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  // Reset states when video changes
  useEffect(() => {
    setHasCompleted(false);
    setIsLoading(true);
    setCurrentTime(0);
    setDuration(0);
    setIsPlaying(false);
    setPlayerReady(false);
    setProgress(0);
    setCanProceed(false);
    setLastTime(0);
    
    // Clear interval
    if (progressInterval.current) {
      clearInterval(progressInterval.current);
      progressInterval.current = null;
    }
  }, [videoId]);

  const togglePlayPause = useCallback(async () => {
    if (!playerRef.current || !playerReady) return;
    
    try {
      if (isPlaying) {
        await playerRef.current.pauseVideo();
      } else {
        await playerRef.current.playVideo();
      }
    } catch (error) {
      console.error('Error toggling play/pause:', error);
    }
  }, [isPlaying, playerReady]);

  const handleReplay = useCallback(async () => {
    if (!playerRef.current || !playerReady) return;
    
    try {
      await playerRef.current.seekTo(0, true);
      await playerRef.current.playVideo();
      setProgress(0);
      setLastTime(0);
      setCanProceed(false);
      setHasCompleted(false);
      onForceReplay && onForceReplay();
    } catch (error) {
      console.error('Error during replay:', error);
    }
  }, [playerReady, onForceReplay]);

  const handleQuizStart = () => {
    onComplete && onComplete();
  };

  if (!youtubeVideoId) {
    console.error('VideoPlayer: No valid YouTube video ID found, input was:', videoId);
    return (
      <View style={styles.container}>
        <View style={styles.videoContainer}>
          <View style={styles.errorContainer}>
            <Ionicons name="alert-circle-outline" size={48} color="#ccc" />
            <Text style={styles.errorText}>Video không khả dụng</Text>
            <Text style={styles.errorSubText}>Video ID: {String(videoId) || 'undefined'}</Text>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.videoContainer}>
        <YoutubePlayer
          ref={playerRef}
          height={220}
          play={false}
          videoId={youtubeVideoId}
          onChangeState={onStateChange}
          onReady={onPlayerReady}
          initialPlayerParams={{
            controls: 1,
            showClosedCaptions: false,
            modestbranding: 1,
            rel: 0,
            disablekb: 1,
          }}
          webViewStyle={styles.video}
        />

        {isLoading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#4655b9" />
            <Text style={styles.loadingText}>Đang tải video...</Text>
          </View>
        )}
      </View>

      {/* Progress Bar */}
      <View style={styles.progressSection}>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
        </View>
        <Text style={styles.progressText}>
          {Math.floor(progress)}% - Xem ít nhất 70% để làm bài quiz
        </Text>
        <Text style={styles.timeText}>
          {formatTime(currentTime)} / {formatTime(duration)}
        </Text>
      </View>

      {/* Action Buttons */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[
            styles.quizButton,
            { backgroundColor: canProceed ? '#4655b9' : '#ccc' }
          ]}
          disabled={!canProceed}
          onPress={handleQuizStart}
        >
          <Ionicons 
            name="clipboard-outline" 
            size={20} 
            color="white" 
            style={styles.buttonIcon} 
          />
          <Text style={styles.buttonText}>Làm bài kiểm tra</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.replayButton} onPress={handleReplay}>
          <Ionicons 
            name="refresh-outline" 
            size={20} 
            color="#4655b9" 
            style={styles.buttonIcon} 
          />
          <Text style={[styles.buttonText, { color: '#4655b9' }]}>Xem lại</Text>
        </TouchableOpacity>
      </View>

      {/* Completion Message */}
      {hasCompleted && (
        <View style={styles.completionMessage}>
          <Ionicons name="checkmark-circle" size={24} color="#4CAF50" />
          <Text style={styles.completionText}>
            Video đã hoàn thành! Bạn có thể tiếp tục với bài quiz.
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { 
    width: '100%',
    marginBottom: 20,
  },
  videoContainer: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: '#000',
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
    marginBottom: 15,
  },
  video: { 
    width: '100%', 
    height: '100%', 
    borderRadius: 12 
  },
  loadingContainer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    zIndex: 10,
  },
  loadingText: { 
    color: '#fff', 
    fontSize: 14, 
    marginTop: 10 
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  errorText: { 
    color: '#666', 
    fontSize: 14, 
    marginTop: 10 
  },
  errorSubText: {
    color: '#999',
    fontSize: 12,
    marginTop: 5,
    textAlign: 'center',
  },
  progressSection: {
    marginBottom: 15,
  },
  progressBar: {
    height: 6,
    backgroundColor: '#e8e8e8',
    borderRadius: 3,
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4655b9',
    borderRadius: 3,
  },
  progressText: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  timeText: {
    fontSize: 12,
    color: '#999',
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  quizButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  replayButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#4655b9',
    backgroundColor: 'white',
  },
  buttonIcon: {
    marginRight: 8,
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '500',
    color: 'white',
  },
  completionMessage: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E8',
    padding: 15,
    borderRadius: 8,
    marginTop: 10,
  },
  completionText: {
    marginLeft: 10,
    color: '#4CAF50',
    fontSize: 14,
    fontWeight: '500',
    flex: 1,
  },
});

export default VideoPlayer;
