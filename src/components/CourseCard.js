import { View, Text, TouchableOpacity, Image } from 'react-native';
import { formatTime } from '../utils/formatTime';

const LEVEL_LABELS = {
  beginner: 'Cơ bản',
  intermediate: 'Trung cấp',
  advanced: 'Nâng cao',
};

const DEFAULT_IMG = 'https://dummyimage.com/240x120/cccccc/fff.jpg&text=Course';

function getAgeGroupText(ageGroup) {
  if (Array.isArray(ageGroup)) {
    return ageGroup.map(group => {
      switch (group) {
        case 'students': return 'Học sinh';
        case 'university-students': return 'Sinh viên';
        case 'parents': return 'Phụ huynh';
        case 'teachers': return 'Giáo viên';
        case 'adults': return 'Người lớn';
        case 'elderly': return 'Người cao tuổi';
        case 'other': return 'Khác';
        default: return group;
      }
    }).join(', ');
  }
  return '';
}

function getDrugPreventionText(specialties) {
  const map = {
    'addiction-counseling': 'Tư vấn cai nghiện',
    'prevention-education': 'Giáo dục phòng ngừa',
    'harm-reduction': 'Giảm tác hại',
    'family-therapy': 'Trị liệu gia đình',
    'peer-support': 'Hỗ trợ đồng đẳng',
    'crisis-intervention': 'Can thiệp khủng hoảng',
    'recovery-support': 'Hỗ trợ phục hồi',
    'assessment-specialist': 'Chuyên gia đánh giá',
  };
  return (specialties || []).map(s => map[s] || s).join(', ');
}

const CourseCard = ({ course, enrolled, progress, onPress }) => (
  <TouchableOpacity
    onPress={onPress}
    style={{
      backgroundColor: "#fff",
      marginVertical: 8,
      borderRadius: 14,
      padding: 16,
      shadowColor: "#000",
      shadowOpacity: 0.06,
      shadowRadius: 8,
      elevation: 1,
    }}
    activeOpacity={0.9}
  >
    <Image
      source={{ uri: course.thumbnailUrl || DEFAULT_IMG }}
      style={{
        width: "100%",
        height: 120,
        borderRadius: 12,
        backgroundColor: "#eee",
      }}
      resizeMode="cover"
    />
    <Text style={{ fontWeight: "bold", fontSize: 18, marginTop: 10 }}>
      {course.title}
    </Text>
    <Text style={{ color: "#888", marginTop: 2 }}>
      {LEVEL_LABELS[course.level] || "Không xác định"} | ⭐{" "}
      {Number(course.averageRating || 0).toFixed(1)}{" "}
    </Text>
    <Text style={{ color: "#555", marginTop: 2 }}>
      Đối tượng: {getAgeGroupText(course.ageGroup)}
    </Text>
    {course.drugPreventionSpecialties?.length > 0 && (
      <Text style={{ color: "#555", marginTop: 2 }}>
        Chuyên môn: {getDrugPreventionText(course.drugPreventionSpecialties)}
      </Text>
    )}
    <Text style={{ color: "#555", marginTop: 2 }}>
      Thời lượng: {formatTime(course.duration || 0)}
    </Text>
    <Text style={{ color: "#555", marginTop: 2 }}>
      Số học viên: {course.enrollmentsCount || 0}
    </Text>
    <Text style={{ color: "#555", marginTop: 2 }}>
      Giá: {course.isFree ? "Miễn phí" : `${course.price}₫`}
    </Text>
    <View
      style={{
        marginTop: 8,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
      }}
    >
      <Text
        style={{ fontWeight: "bold", color: enrolled ? "#16a34a" : "#2563eb" }}
      >
        {progress?.complete
          ? "Đã hoàn thành"
          : enrolled
          ? "Tiếp tục học"
          : "Tham gia"}
      </Text>
      {/* có thể gắn thêm nút hoặc icon */}
    </View>
  </TouchableOpacity>
);

export default CourseCard;
