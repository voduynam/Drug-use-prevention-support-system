import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  Image,
  Linking,
  SafeAreaView,
} from "react-native";
import { Ionicons } from '@expo/vector-icons';
import surveyService from "../services/surveyService";
import programService from "../services/programService";
import userService from "../services/userService";
import { useFocusEffect } from '@react-navigation/native';
import HeaderBack from '../components/HeaderBack';

// Link ảnh mặc định cho khoá học và chương trình
const DEFAULT_COURSE_IMG =
  "https://dummyimage.com/240x120/cccccc/fff.jpg&text=Course";
const DEFAULT_PROGRAM_IMG =
  "https://dummyimage.com/240x120/cccccc/fff.jpg&text=Program";

const TAB_LIST = [
  { key: "courses", label: "Khóa học", icon: "book-outline" },
  { key: "programs", label: "Chương trình", icon: "people-outline" },
  { key: "risk", label: "Đánh giá nguy cơ", icon: "analytics-outline" },
];

const getLevelText = (level) => {
  switch (level) {
    case "beginner":
      return "Cơ bản";
    case "intermediate":
      return "Trung cấp";
    case "advanced":
      return "Nâng cao";
    default:
      return level || "";
  }
};
const getAgeGroupText = (ageGroup) => {
  if (Array.isArray(ageGroup)) {
    return ageGroup.map(getAgeGroupText).join(", ");
  }
  switch (ageGroup) {
    case "students":
      return "Học sinh";
    case "university-students":
      return "Sinh viên";
    case "parents":
      return "Phụ huynh";
    case "teachers":
      return "Giáo viên";
    case "adults":
      return "Người lớn (25-60 tuổi)";
    case "elderly":
      return "Người cao tuổi";
    case "other":
      return "Khác";
    default:
      return ageGroup || "";
  }
};
const getSpecialtyText = (specialty) => {
  switch (specialty) {
    case "addiction-counseling":
      return "Tư vấn cai nghiện";
    case "prevention-education":
      return "Giáo dục phòng ngừa";
    case "harm-reduction":
      return "Giảm tác hại";
    case "family-therapy":
      return "Trị liệu gia đình";
    case "peer-support":
      return "Hỗ trợ đồng đẳng";
    case "crisis-intervention":
      return "Can thiệp khủng hoảng";
    case "recovery-support":
      return "Hỗ trợ phục hồi";
    case "assessment-specialist":
      return "Chuyên gia đánh giá";
    default:
      return specialty || "";
  }
};
const getProgramTypeText = (type) => {
  switch (type) {
    case "school":
      return "Trường học";
    case "community":
      return "Cộng đồng";
    case "online":
      return "Trực tuyến";
    case "pilot":
      return "Thí điểm";
    case "other":
      return "Khác";
    default:
      return type || "";
  }
};
const getTargetAudienceText = (aud) => {
  if (Array.isArray(aud)) {
    return aud.map(getTargetAudienceText).join(", ");
  }
  switch (aud) {
    case "students":
      return "Học sinh (6-18 tuổi)";
    case "university-students":
      return "Sinh viên (18-25 tuổi)";
    case "parents":
      return "Phụ huynh";
    case "teachers":
      return "Giáo viên";
    case "adults":
      return "Người lớn (25-60 tuổi)";
    case "elderly":
      return "Người cao tuổi";
    default:
      return aud || "";
  }
};

const formatDate = (dateStr) => {
  if (!dateStr) return "";
  return new Date(dateStr).toLocaleDateString("vi-VN");
};
const formatDateTime = (dateStr) => {
  if (!dateStr) return "";
  return new Date(dateStr).toLocaleString("vi-VN");
};
const openLink = (url) => {
  if (url) Linking.openURL(url);
};
const Tag = ({ text, color = "#eee" }) => (
  <View
    style={{
      backgroundColor: color,
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: 6,
      marginRight: 5,
      marginBottom: 3,
    }}
  >
    <Text style={{ color: "#222", fontSize: 13 }}>{text}</Text>
  </View>
);

const ActivityHistoryScreen = ({ navigation }) => {
  const [activeTab, setActiveTab] = useState("courses");
  const [loading, setLoading] = useState(false);

  const [courseHistory, setCourseHistory] = useState([]);
  const [programHistory, setProgramHistory] = useState([]);
  const [riskAssessmentHistory, setRiskAssessmentHistory] = useState([]);

  useEffect(() => {
    fetchTabData(activeTab);
  }, [activeTab]);

  useFocusEffect(
    React.useCallback(() => {
      fetchTabData(activeTab);
    }, [activeTab])
  );

  const fetchTabData = async (tab) => {
    setLoading(true);
    try {
      if (tab === "courses") {
        const res = await userService.getActivityHistory();
        setCourseHistory(res.data?.courseHistory || []);
      }
      if (tab === "programs") {
        const res = await programService.getMyRegistrations();
        setProgramHistory(res.data?.programs || []);
      }
      if (tab === "risk") {
        const res = await surveyService.getUserSurveyHistory();
        const surveys = res.data || [];
        // Filter for risk assessment surveys - check multiple possible fields
        const risk = surveys.filter((s) => {
          return (
            s.surveyType === "risk" || 
            s.type === "risk" || 
            s.assessmentType === "risk" ||
            s.surveyType === "ASSIST" ||
            s.surveyType === "CRAFFT" ||
            s.surveyType === "DAST-10" ||
            s.type === "ASSIST" ||
            s.type === "CRAFFT" ||
            s.type === "DAST-10" ||
            s.assessmentType === "ASSIST" ||
            s.assessmentType === "CRAFFT" ||
            s.assessmentType === "DAST-10" ||
            (s.surveyTitle && s.surveyTitle.toLowerCase().includes('nguy cơ')) ||
            (s.title && s.title.toLowerCase().includes('nguy cơ'))
          );
        });
        setRiskAssessmentHistory(risk);
      }
    } catch (e) {
      console.log("Có lỗi xảy ra ở fetchTabData:", e); 
    } finally {
      setLoading(false);
    }
  };

  // ========== UI ==========

  const renderCourseCard = (item) => (
    <TouchableOpacity
      key={item.id}
      style={styles.card}
      onPress={() => navigation.navigate('CourseDetail', { courseId: item.courseId })}
      activeOpacity={0.85}
    >
      <Image
        source={{ uri: item.thumbnailUrl || DEFAULT_COURSE_IMG }}
        style={styles.thumbnail}
        resizeMode="cover"
      />
      <View style={styles.cardContent}>
        <View style={styles.cardHeader}>
          <Ionicons name="book-outline" size={20} color="#4CAF50" />
          <Text style={styles.title}>{item.title}</Text>
        </View>
        
        <View style={styles.cardInfo}>
          <View style={styles.infoRow}>
            <Ionicons name="time-outline" size={14} color="#666" />
            <Text style={styles.meta}>Thời gian: {item.duration}</Text>
          </View>
          
          <View style={styles.infoRow}>
            <Ionicons name="layers-outline" size={14} color="#666" />
            <Text style={styles.meta}>Bài học: {item.lessonsCount}</Text>
          </View>
          
          <View style={styles.infoRow}>
            <Ionicons name="star-outline" size={14} color="#666" />
            <Text style={styles.meta}>Cấp độ: {getLevelText(item.level)}</Text>
          </View>
          
          <View style={styles.infoRow}>
            <Ionicons name="people-outline" size={14} color="#666" />
            <Text style={styles.meta}>Đối tượng: {getAgeGroupText(item.targetAgeGroups)}</Text>
          </View>
          
          <View style={styles.infoRow}>
            <Ionicons name="calendar-outline" size={14} color="#666" />
            <Text style={styles.meta}>Hoàn thành: {formatDate(item.completedAt)}</Text>
          </View>
          
          {item.certificateUrl && (
            <TouchableOpacity
              style={styles.linkContainer}
              onPress={() => openLink(item.certificateUrl)}
            >
              <Ionicons name="document-text-outline" size={14} color="#1565c0" />
              <Text style={styles.linkText}>Xem chứng chỉ</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderProgramCard = (item) => (
    <TouchableOpacity
      key={item.id}
      style={styles.card}
      onPress={() => navigation.navigate('ProgramDetail', { programId: item.programId })}
      activeOpacity={0.85}
    >
      <Image
        source={{ uri: item.thumbnailUrl || DEFAULT_PROGRAM_IMG }}
        style={styles.thumbnail}
        resizeMode="cover"
      />
      <View style={styles.cardContent}>
        <View style={styles.cardHeader}>
          <Ionicons name="people-outline" size={20} color="#2196F3" />
          <Text style={styles.title}>{item.title}</Text>
        </View>
        
        <View style={styles.cardInfo}>
          <View style={styles.infoRow}>
            <Ionicons name="business-outline" size={14} color="#666" />
            <Text style={styles.meta}>Tổ chức: {item.organization}</Text>
          </View>
          
          <View style={styles.infoRow}>
            <Ionicons name="location-outline" size={14} color="#666" />
            <Text style={styles.meta}>Địa điểm: {item.location}</Text>
          </View>
          
          <View style={styles.infoRow}>
            <Ionicons name="calendar-outline" size={14} color="#666" />
            <Text style={styles.meta}>Thời gian: {formatDate(item.startDate)} - {formatDate(item.endDate)}</Text>
          </View>
          
          <View style={styles.infoRow}>
            <Ionicons name="people-circle-outline" size={14} color="#666" />
            <Text style={styles.meta}>Đối tượng: {getTargetAudienceText(item.targetAudience)}</Text>
          </View>
          
          <View style={styles.infoRow}>
            <Ionicons name="checkmark-circle-outline" size={14} color="#666" />
            <Text style={styles.meta}>Trạng thái: {getProgramStatus(item)}</Text>
          </View>
          
          {item.certificateUrl && (
            <TouchableOpacity
              style={styles.linkContainer}
              onPress={() => openLink(item.certificateUrl)}
            >
              <Ionicons name="document-text-outline" size={14} color="#1565c0" />
              <Text style={styles.linkText}>Xem chứng chỉ</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderRiskCard = (item) => (
    <TouchableOpacity
      key={item.id}
      style={styles.riskCard}
      onPress={() => navigation.navigate('RiskResultDetail', { surveyId: item.surveyId, submissionId: item.submissionId, surveyData: item })}
      activeOpacity={0.85}
    >
      <View style={styles.riskCardHeader}>
        <Ionicons name="analytics-outline" size={24} color="#4CAF50" />
        <View style={styles.riskCardTitleContainer}>
          <Text style={styles.riskTitle}>{item.surveyTitle}</Text>
          <Text style={styles.riskType}>Loại: {item.assessmentType}</Text>
        </View>
      </View>
      
      <View style={styles.riskCardContent}>
        <View style={styles.riskInfoRow}>
          <Ionicons name="time-outline" size={16} color="#666" />
          <Text style={styles.riskMeta}>
            Hoàn thành: {formatDateTime(item.completedAt)}
          </Text>
        </View>
        
        <View style={styles.riskInfoRow}>
          <Ionicons name="trophy-outline" size={16} color="#2196F3" />
          <Text style={styles.riskMeta}>
            Kết quả: {surveyService.getRiskLevelText(item.riskLevel)}
          </Text>
        </View>
        
        {item.totalScore !== undefined && item.maxScore !== undefined && (
          <View style={styles.riskInfoRow}>
            <Ionicons name="star-outline" size={16} color="#FF9800" />
            <Text style={styles.riskMeta}>
              Điểm: {item.totalScore}/{item.maxScore}
            </Text>
          </View>
        )}
        
        {item.riskPercentage !== undefined && (
          <View style={styles.riskInfoRow}>
            <Ionicons name="pie-chart-outline" size={16} color="#E91E63" />
            <Text style={styles.riskMeta}>
              Tỷ lệ nguy cơ: {Math.round(item.riskPercentage)}%
            </Text>
          </View>
        )}
        
        {item.riskCategory && (
          <View style={styles.riskInfoRow}>
            <Ionicons name="information-circle-outline" size={16} color="#9C27B0" />
            <Text style={styles.riskMeta}>Phân loại: {item.riskCategory}</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );

  const renderTab = () => {
    if (loading) {
      return <ActivityIndicator size="large" style={{ margin: 32 }} />;
    }
    if (activeTab === "courses") {
      if (!courseHistory.length) return <Empty text="Chưa có khóa học nào." />;
      return (
        <ScrollView>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Lịch sử khóa học</Text>
            <Text style={styles.sectionSubtitle}>
              Tổng cộng {courseHistory.length} khóa học
            </Text>
          </View>
          {courseHistory.map(renderCourseCard)}
        </ScrollView>
      );
    }
    if (activeTab === "programs") {
      if (!programHistory.length)
        return <Empty text="Chưa tham gia chương trình nào." />;
      return (
        <ScrollView>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Lịch sử chương trình</Text>
            <Text style={styles.sectionSubtitle}>
              Tổng cộng {programHistory.length} chương trình
            </Text>
          </View>
          {programHistory.map(renderProgramCard)}
        </ScrollView>
      );
    }
    if (activeTab === "risk") {
      if (!riskAssessmentHistory.length)
        return <Empty text="Chưa có đánh giá nguy cơ nào." />;
      return (
        <ScrollView>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Lịch sử đánh giá nguy cơ</Text>
            <Text style={styles.sectionSubtitle}>
              Tổng cộng {riskAssessmentHistory.length} đánh giá
            </Text>
          </View>
          {riskAssessmentHistory.map(renderRiskCard)}
        </ScrollView>
      );
    }
    return null;
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#f5f5f5" }}>
      <HeaderBack title="Lịch sử hoạt động" onBack={() => navigation.goBack()} />
      
      {/* Summary Cards */}
      <View style={styles.summaryContainer}>
        <View style={styles.summaryCard}>
          <Ionicons name="book-outline" size={24} color="#4CAF50" />
          <Text style={styles.summaryNumber}>{courseHistory.length}</Text>
          <Text style={styles.summaryLabel}>Khóa học</Text>
        </View>
        <View style={styles.summaryCard}>
          <Ionicons name="people-outline" size={24} color="#2196F3" />
          <Text style={styles.summaryNumber}>{programHistory.length}</Text>
          <Text style={styles.summaryLabel}>Chương trình</Text>
        </View>
        <View style={styles.summaryCard}>
          <Ionicons name="analytics-outline" size={24} color="#FF9800" />
          <Text style={styles.summaryNumber}>{riskAssessmentHistory.length}</Text>
          <Text style={styles.summaryLabel}>Đánh giá</Text>
        </View>
      </View>

      <View style={styles.tabBar}>
        {TAB_LIST.map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[
              styles.tabButton,
              activeTab === tab.key && styles.activeTab,
            ]}
            onPress={() => setActiveTab(tab.key)}
          >
            <Ionicons
              name={tab.icon}
              size={24}
              style={
                activeTab === tab.key ? styles.activeTabText : styles.tabText
              }
            />
            <Text
              style={
                activeTab === tab.key ? styles.activeTabText : styles.tabText
              }
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      {renderTab()}
    </SafeAreaView>
  );
};

const Empty = ({ text }) => (
  <View style={styles.emptyContainer}>
    <Ionicons name="information-circle-outline" size={48} color="#ccc" />
    <Text style={styles.emptyText}>{text}</Text>
  </View>
);

const getProgramStatus = (program) => {
  switch (program.participationStatus) {
    case "completed":
      return "Đã hoàn thành";
    case "attended":
      return "Đã tham gia";
    case "registered":
      return "Đã đăng ký";
    default:
      return "Chưa xác định";
  }
};

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderBottomColor: "#eee",
    borderBottomWidth: 1,
    paddingHorizontal: 10,
  },
  tabButton: {
    flexDirection: "column",
    alignItems: "center",
    padding: 20,
    flex: 1,
  },
  activeTab: {
    borderBottomColor: "#4CAF50",
    borderBottomWidth: 3,
    backgroundColor: "#f8fff8",
  },
  tabText: {
    color: "#888",
    fontSize: 13,
    marginTop: 6,
    fontWeight: "500",
  },
  activeTabText: {
    color: "#4CAF50",
    fontWeight: "bold",
    fontSize: 14,
  },
  card: {
    flexDirection: "row",
    backgroundColor: "#fff",
    margin: 10,
    padding: 16,
    borderRadius: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 3.84,
    elevation: 2,
  },
  thumbnail: {
    width: 80,
    height: 80,
    borderRadius: 10,
    backgroundColor: "#eee",
  },
  cardContent: {
    flex: 1,
    marginLeft: 12,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  title: {
    fontWeight: "bold",
    fontSize: 16,
    color: "#333",
    flexWrap: "wrap",
  },
  cardInfo: {
    marginTop: 4,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 2,
  },
  meta: {
    color: "#555",
    fontSize: 14,
    flexWrap: "wrap",
  },
  linkContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
  },
  linkText: {
    color: "#1565c0",
    fontWeight: "bold",
    marginLeft: 4,
    textDecorationLine: "underline",
  },
  riskCard: {
    backgroundColor: "#fff",
    margin: 10,
    padding: 16,
    borderRadius: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 3.84,
    elevation: 2,
    flexDirection: "column",
    alignItems: "flex-start",
    flex: 1,
  },
  riskCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  riskCardTitleContainer: {
    marginLeft: 10,
  },
  riskTitle: {
    fontWeight: "bold",
    fontSize: 16,
    color: "#333",
    flexWrap: "wrap",
  },
  riskType: {
    fontSize: 14,
    color: "#555",
    flexWrap: "wrap",
  },
  riskCardContent: {
    width: "100%",
  },
  riskInfoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  riskMeta: {
    color: "#555",
    fontSize: 14,
    marginLeft: 5,
    flexWrap: "wrap",
  },
  summaryContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    backgroundColor: "#fff",
    paddingVertical: 15,
    paddingHorizontal: 10,
    marginBottom: 10,
    borderRadius: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 3.84,
    elevation: 2,
  },
  summaryCard: {
    alignItems: "center",
  },
  summaryNumber: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#4CAF50",
    marginTop: 5,
  },
  summaryLabel: {
    fontSize: 14,
    color: "#888",
    marginTop: 2,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#f5f5f5",
  },
  emptyText: {
    marginTop: 10,
    color: "#888",
    fontSize: 16,
    textAlign: "center",
  },
  sectionHeader: {
    backgroundColor: "#fff",
    padding: 16,
    marginHorizontal: 10,
    marginTop: 10,
    borderRadius: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 3.84,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: "#666",
  },
});

export default ActivityHistoryScreen;
