import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  FlatList,
  Alert,
  StyleSheet,
  ActivityIndicator,
  RefreshControl
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import axiosInstance from '../utils/axiosInstance';

const DiscussionSection = ({ courseId, videoId = null }) => {
  const [discussions, setDiscussions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [replyingTo, setReplyingTo] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  // Fetch discussions
  const fetchDiscussions = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
        setPage(1);
      } else {
        setLoading(true);
      }

      const params = {
        page: isRefresh ? 1 : page,
        limit: 20
      };
      if (videoId) params.videoId = videoId;

      const response = await axiosInstance.get(`/discussion/courses/${courseId}/discussions`, {
        params
      });

      if (response.data.success) {
        if (isRefresh) {
          setDiscussions(response.data.data.discussions);
          setPage(2);
        } else {
          setDiscussions(prev => page === 1 ? response.data.data.discussions : [...prev, ...response.data.data.discussions]);
          setPage(prev => prev + 1);
        }
        setHasMore(response.data.data.hasMore);
      }
    } catch (error) {
      console.error('Fetch discussions error:', error);
      Alert.alert('Lỗi', 'Không thể tải thảo luận');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [courseId, videoId, page]);

  // Load discussions on mount
  useEffect(() => {
    fetchDiscussions();
  }, [courseId, videoId]);

  // Submit comment or reply
  const submitComment = async () => {
    if (!newComment.trim()) return;

    setSubmitting(true);
    try {
      const payload = {
        content: newComment.trim(),
        videoId,
        parentId: replyingTo?.parentId || replyingTo?._id || null
      };

      const response = await axiosInstance.post(`/discussion/courses/${courseId}/discussions`, payload);

      if (response.data.success) {
        // Add new comment to top of list if it's a top-level comment
        if (!replyingTo) {
          setDiscussions(prev => [response.data.data, ...prev]);
        } else {
          // Refresh discussions to show new reply
          fetchDiscussions(true);
        }
        
        setNewComment('');
        setReplyingTo(null);
        Alert.alert('Thành công', 'Đã thêm bình luận');
      }
    } catch (error) {
      console.error('Submit comment error:', error);
      Alert.alert('Lỗi', error.response?.data?.message || 'Không thể gửi bình luận');
    } finally {
      setSubmitting(false);
    }
  };

  // Like/Unlike discussion
  const toggleLike = async (discussionId) => {
    try {
      const response = await axiosInstance.post(`/discussion/discussions/${discussionId}/like`);
      
      if (response.data.success) {
        // Update local state
        setDiscussions(prev => prev.map(discussion => {
          if (discussion._id === discussionId) {
            return {
              ...discussion,
              isLiked: response.data.data.isLiked,
              likesCount: response.data.data.likesCount
            };
          }
          return discussion;
        }));
      }
    } catch (error) {
      console.error('Toggle like error:', error);
    }
  };

  // Load more discussions
  const loadMore = () => {
    if (!loading && hasMore) {
      fetchDiscussions();
    }
  };

  // Render single discussion item
  const renderDiscussion = ({ item }) => (
    <DiscussionItem
      discussion={item}
      onReply={setReplyingTo}
      onLike={toggleLike}
      courseId={courseId}
    />
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>
          {videoId ? 'Thảo luận video' : 'Thảo luận khóa học'}
        </Text>
        <Text style={styles.discussionCount}>
          {discussions.length} bình luận
        </Text>
      </View>

      {/* Comment Input */}
      <View style={styles.inputContainer}>
        {replyingTo && (
          <View style={styles.replyingToContainer}>
            <Text style={styles.replyingToText}>
              Đang trả lời {replyingTo.userId.name}
            </Text>
            <TouchableOpacity onPress={() => setReplyingTo(null)}>
              <Icon name="close" size={20} color="#666" />
            </TouchableOpacity>
          </View>
        )}
        
        <View style={styles.inputRow}>
          <TextInput
            style={styles.textInput}
            placeholder={replyingTo ? "Viết phản hồi..." : "Viết bình luận..."}
            value={newComment}
            onChangeText={setNewComment}
            multiline
            maxLength={2000}
          />
          <TouchableOpacity
            style={[styles.submitButton, !newComment.trim() && styles.submitButtonDisabled]}
            onPress={submitComment}
            disabled={!newComment.trim() || submitting}
          >
            {submitting ? (
              <ActivityIndicator size="small" color="#007AFF" />
            ) : (
              <Icon name="send" size={20} color="#007AFF" />
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Discussions List */}
      <FlatList
        data={discussions}
        renderItem={renderDiscussion}
        keyExtractor={(item) => item._id}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => fetchDiscussions(true)} />
        }
        onEndReached={loadMore}
        onEndReachedThreshold={0.1}
        ListFooterComponent={
          loading && page > 1 ? (
            <View style={styles.loadingFooter}>
              <ActivityIndicator size="small" color="#007AFF" />
            </View>
          ) : null
        }
        ListEmptyComponent={
          !loading ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>Chưa có bình luận nào</Text>
            </View>
          ) : null
        }
      />
    </View>
  );
};

// Discussion Item Component
const DiscussionItem = ({ discussion, onReply, onLike, courseId }) => {
  const [showReplies, setShowReplies] = useState(false);
  const [replies, setReplies] = useState([]);
  const [loadingReplies, setLoadingReplies] = useState(false);

  // Load replies
  const loadReplies = async () => {
    if (discussion.repliesCount === 0) return;
    
    setLoadingReplies(true);
    try {
      const response = await axiosInstance.get(`/discussion/discussions/${discussion._id}/replies`);
      if (response.data.success) {
        setReplies(response.data.data.replies);
        setShowReplies(true);
      }
    } catch (error) {
      console.error('Load replies error:', error);
    } finally {
      setLoadingReplies(false);
    }
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now - date) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Vừa xong';
    if (diffInMinutes < 60) return `${diffInMinutes} phút trước`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)} giờ trước`;
    return `${Math.floor(diffInMinutes / 1440)} ngày trước`;
  };

  return (
    <View style={styles.discussionItem}>
      {/* Main Discussion */}
      <View style={styles.discussionContent}>
        <View style={styles.userInfo}>
          <Text style={styles.userName}>{discussion.userId.name}</Text>
          <Text style={styles.timeText}>{formatTime(discussion.createdAt)}</Text>
        </View>
        
        <Text style={styles.contentText}>{discussion.content}</Text>
        
        <View style={styles.actionRow}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => onLike(discussion._id)}
          >
            <Icon
              name={discussion.isLiked ? "thumb-up" : "thumb-up-off-alt"}
              size={16}
              color={discussion.isLiked ? "#007AFF" : "#666"}
            />
            <Text style={[styles.actionText, discussion.isLiked && styles.likedText]}>
              {discussion.likesCount || 0}
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => onReply(discussion)}
          >
            <Icon name="reply" size={16} color="#666" />
            <Text style={styles.actionText}>Trả lời</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Replies Section */}
      {discussion.repliesCount > 0 && (
        <View style={styles.repliesSection}>
          <TouchableOpacity
            style={styles.showRepliesButton}
            onPress={showReplies ? () => setShowReplies(false) : loadReplies}
          >
            <Text style={styles.showRepliesText}>
              {showReplies
                ? 'Ẩn phản hồi'
                : `Xem ${discussion.repliesCount} phản hồi`
              }
            </Text>
            {loadingReplies && <ActivityIndicator size="small" color="#007AFF" />}
          </TouchableOpacity>

          {showReplies && (
            <View style={styles.repliesContainer}>
              {replies.map((reply) => (
                <View key={reply._id} style={styles.replyItem}>
                  <View style={styles.userInfo}>
                    <Text style={styles.userName}>{reply.userId.name}</Text>
                    <Text style={styles.timeText}>{formatTime(reply.createdAt)}</Text>
                  </View>
                  <Text style={styles.contentText}>{reply.content}</Text>
                </View>
              ))}
            </View>
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  discussionCount: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  inputContainer: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  replyingToContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    padding: 8,
    borderRadius: 8,
    marginBottom: 8,
  },
  replyingToText: {
    fontSize: 14,
    color: '#666',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  textInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    maxHeight: 100,
    marginRight: 8,
  },
  submitButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  discussionItem: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  discussionContent: {
    marginBottom: 8,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  userName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginRight: 8,
  },
  timeText: {
    fontSize: 12,
    color: '#666',
  },
  contentText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
    marginBottom: 8,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
    paddingVertical: 4,
  },
  actionText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
  likedText: {
    color: '#007AFF',
  },
  repliesSection: {
    marginLeft: 16,
    marginTop: 8,
  },
  showRepliesButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  showRepliesText: {
    fontSize: 12,
    color: '#007AFF',
    marginRight: 8,
  },
  repliesContainer: {
    marginTop: 8,
  },
  replyItem: {
    backgroundColor: '#f8f8f8',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  loadingFooter: {
    padding: 16,
    alignItems: 'center',
  },
  emptyContainer: {
    padding: 32,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#666',
  },
});

export default DiscussionSection; 