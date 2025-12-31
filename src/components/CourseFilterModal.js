import React, { useState } from 'react';
import { Modal, View, Text, TouchableOpacity, ScrollView, Switch } from 'react-native';

const categories = [
  { value: null, label: 'Tất cả' },
  { value: 'students', label: 'Học sinh' },
  { value: 'university-students', label: 'Sinh viên' },
  { value: 'parents', label: 'Phụ huynh' },
  { value: 'teachers', label: 'Giáo viên' },
  { value: 'adults', label: 'Người lớn' },
  { value: 'elderly', label: 'Người cao tuổi' },
  { value: 'other', label: 'Khác' },
];

const levels = [
  { value: null, label: 'Tất cả' },
  { value: 'beginner', label: 'Cơ bản' },
  { value: 'intermediate', label: 'Trung cấp' },
  { value: 'advanced', label: 'Nâng cao' },
];

const drugPreventionSpecialties = [
  { value: 'addiction-counseling', label: 'Tư vấn cai nghiện' },
  { value: 'prevention-education', label: 'Giáo dục phòng ngừa' },
  { value: 'harm-reduction', label: 'Giảm tác hại' },
  { value: 'family-therapy', label: 'Trị liệu gia đình' },
  { value: 'peer-support', label: 'Hỗ trợ đồng đẳng' },
  { value: 'crisis-intervention', label: 'Can thiệp khủng hoảng' },
  { value: 'recovery-support', label: 'Hỗ trợ phục hồi' },
  { value: 'assessment-specialist', label: 'Chuyên gia đánh giá' },
];

const ratings = [5, 4, 3, 2, 1];

const sortOptions = [
  { value: '-createdAt', label: 'Mới nhất' },
  { value: 'createdAt', label: 'Cũ nhất' },
  { value: '-averageRating', label: 'Đánh giá cao nhất' },
];

const CourseFilterModal = ({ visible, onClose, filters, onApply }) => {
  const [local, setLocal] = useState(filters);

  const handleApply = () => {
    onApply(local);
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={{ flex: 1, backgroundColor: '#0007', justifyContent: 'flex-end' }}>
        <View style={{ backgroundColor: '#fff', borderTopLeftRadius: 18, borderTopRightRadius: 18, padding: 18, maxHeight: '88%' }}>
          <ScrollView>
            <Text style={{ fontWeight: 'bold', fontSize: 18, marginBottom: 12 }}>Bộ lọc</Text>
            {/* Category */}
            <Text style={{ fontWeight: 'bold', marginBottom: 8 }}>Đối tượng</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexDirection: 'row' }}>
              {categories.map(c => (
                <TouchableOpacity
                  key={c.value}
                  style={{
                    padding: 8,
                    backgroundColor: local.category === c.value ? '#2563eb' : '#f1f5f9',
                    borderRadius: 8,
                    marginRight: 8,
                  }}
                  onPress={() => setLocal(l => ({ ...l, category: c.value }))}
                >
                  <Text style={{ color: local.category === c.value ? '#fff' : '#1e293b' }}>{c.label}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            {/* Level */}
            <Text style={{ fontWeight: 'bold', marginTop: 16, marginBottom: 8 }}>Cấp độ</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexDirection: 'row' }}>
              {levels.map(l => (
                <TouchableOpacity
                  key={l.value}
                  style={{
                    padding: 8,
                    backgroundColor: local.level === l.value ? '#2563eb' : '#f1f5f9',
                    borderRadius: 8,
                    marginRight: 8,
                  }}
                  onPress={() => setLocal(o => ({ ...o, level: l.value }))}
                >
                  <Text style={{ color: local.level === l.value ? '#fff' : '#1e293b' }}>{l.label}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            {/* Sort */}
            <Text style={{ fontWeight: 'bold', marginTop: 16, marginBottom: 8 }}>Sắp xếp</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexDirection: 'row' }}>
              {sortOptions.map(s => (
                <TouchableOpacity
                  key={s.value}
                  style={{
                    padding: 8,
                    backgroundColor: local.sort === s.value ? '#2563eb' : '#f1f5f9',
                    borderRadius: 8,
                    marginRight: 8,
                  }}
                  onPress={() => setLocal(o => ({ ...o, sort: s.value }))}
                >
                  <Text style={{ color: local.sort === s.value ? '#fff' : '#1e293b' }}>{s.label}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            {/* Drug Prevention */}
            <Text style={{ fontWeight: 'bold', marginTop: 16, marginBottom: 8 }}>Chuyên môn phòng chống ma túy</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
              {drugPreventionSpecialties.map(d => (
                <TouchableOpacity
                  key={d.value}
                  style={{
                    padding: 8,
                    backgroundColor: Array.isArray(local.drugPreventionSpecialties) && local.drugPreventionSpecialties.includes(d.value) ? '#16a34a' : '#f1f5f9',
                    borderRadius: 8,
                    marginRight: 8, marginBottom: 8,
                  }}
                  onPress={() => {
                    setLocal(l => {
                      let arr = Array.isArray(l.drugPreventionSpecialties) ? [...l.drugPreventionSpecialties] : [];
                      if (arr.includes(d.value)) arr = arr.filter(v => v !== d.value);
                      else arr.push(d.value);
                      return { ...l, drugPreventionSpecialties: arr };
                    });
                  }}
                >
                  <Text style={{ color: Array.isArray(local.drugPreventionSpecialties) && local.drugPreventionSpecialties.includes(d.value) ? '#fff' : '#1e293b' }}>{d.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
            {/* Rating */}
            <Text style={{ fontWeight: 'bold', marginTop: 16, marginBottom: 8 }}>Đánh giá</Text>
            <View style={{ flexDirection: 'row' }}>
              {ratings.map(star => (
                <TouchableOpacity
                  key={star}
                  onPress={() => {
                    setLocal(l => {
                      let arr = Array.isArray(l.ratings) ? [...l.ratings] : [];
                      if (arr.includes(star)) arr = arr.filter(s => s !== star);
                      else arr.push(star);
                      return { ...l, ratings: arr };
                    });
                  }}
                  style={{
                    padding: 8,
                    borderRadius: 8,
                    backgroundColor: Array.isArray(local.ratings) && local.ratings.includes(star) ? '#facc15' : '#f1f5f9',
                    marginRight: 8,
                  }}
                >
                  <Text style={{ color: '#78350f' }}>{'★'.repeat(star)}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={{ flexDirection: 'row', marginTop: 24, marginBottom: 8 }}>
              <TouchableOpacity onPress={onClose} style={{ flex: 1, backgroundColor: '#d1d5db', padding: 12, borderRadius: 10, alignItems: 'center', marginRight: 6 }}>
                <Text style={{ color: '#222' }}>Đóng</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleApply} style={{ flex: 1, backgroundColor: '#2563eb', padding: 12, borderRadius: 10, alignItems: 'center', marginLeft: 6 }}>
                <Text style={{ color: '#fff', fontWeight: 'bold' }}>Áp dụng</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};
export default CourseFilterModal;
