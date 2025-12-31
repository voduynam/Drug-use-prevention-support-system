import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, StatusBar, ActivityIndicator, RefreshControl, Image, SafeAreaView } from 'react-native';
import HeaderBack from '../components/HeaderBack';
import { getConsultants } from '../services/consultantService';

const ConsultationsScreen = ({ navigation, route }) => {
  console.log('[ConsultationsScreen] Component mounted');
  console.log('[ConsultationsScreen] Navigation object:', !!navigation);
  console.log('[ConsultationsScreen] Route object:', !!route);
  
  // Nhận consultationType và homeAddress từ route.params
  const consultationType = route.params?.consultationType;
  const homeAddress = route.params?.homeAddress;
  
  console.log('[ConsultationsScreen] Route params:', route.params);
  console.log('[ConsultationsScreen] consultationType:', consultationType);
  console.log('[ConsultationsScreen] homeAddress:', homeAddress);
  
  const [consultants, setConsultants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchConsultants = useCallback(async () => {
    console.log('[ConsultationsScreen] fetchConsultants called');
    setLoading(true);
    setError(null);
    try {
      // Tạo filters object, thêm consultationType nếu có
      const filters = { limit: 20 };
      if (consultationType) {
        filters.consultationType = consultationType;
      }
      // Nếu có homeAddress, truyền thêm thông tin khu vực để backend lọc chuyên viên phù hợp
      if (homeAddress) {
        if (homeAddress.province?.name) filters.province = homeAddress.province.name;
        if (homeAddress.district?.name) filters.district = homeAddress.district.name;
        if (homeAddress.ward?.name) filters.ward = homeAddress.ward.name;
      }
      
      console.log('[ConsultationsScreen] Calling getConsultants with filters:', filters);
      const res = await getConsultants(filters);
      console.log('[ConsultationsScreen] API response:', res.data);
      // Map dữ liệu API sang UI hiện tại
      const data = (res.data || []).map((item) => {
        const mapped = {
          id: item._id,
          name: item.userId?.name || 'Chuyên gia',
          specialization: item.drugPreventionSpecialties?.[0] || '',
          experience: item.experienceYears ? `${item.experienceYears} năm kinh nghiệm` : '',
          rating: item.averageRating || 0,
          available: item.status === 'active',
          avatar: '👨‍⚕️',
          qualifications: item.qualifications,
          drugPreventionSpecialties: item.drugPreventionSpecialties,
          targetAgeGroups: item.targetAgeGroups,
          experienceYears: item.experienceYears,
          contactInfo: item.contactInfo,
          sessionPrices: item.sessionPrices,
          bio: item.bio,
          status: item.status,
          verification: item.verification,
          raw: item,
        };
        console.log('[ConsultationsScreen] mapped consultant:', mapped);
        return mapped;
      });
      setConsultants(data);
    } catch (err) {
      console.error('[ConsultationsScreen] Error in fetchConsultants:', err);
      setError(err.message || 'Lỗi khi tải danh sách chuyên gia');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [consultationType, homeAddress]); // Thêm homeAddress vào dependency

  useEffect(() => {
    console.log('[ConsultationsScreen] useEffect triggered');
    // Chỉ fetch consultants khi có consultationType
    if (consultationType) {
      fetchConsultants();
    }
  }, [fetchConsultants]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchConsultants();
  };

  // Map tiếng Việt cho drugPreventionSpecialties
  const DRUG_SPECIALTY_MAP = {
    'addiction-counseling': 'Tư vấn cai nghiện',
    'prevention-education': 'Giáo dục phòng ngừa',
    'harm-reduction': 'Giảm tác hại',
    'family-therapy': 'Trị liệu gia đình',
    'peer-support': 'Hỗ trợ đồng đẳng',
    'crisis-intervention': 'Can thiệp khủng hoảng',
    'recovery-support': 'Hỗ trợ phục hồi',
    'assessment-specialist': 'Chuyên gia đánh giá',
  };
  // Map tiếng Việt cho targetAgeGroups
  const AGE_GROUP_MAP = {
    'students': 'Học sinh (6-18 tuổi)',
    'university-students': 'Sinh viên (18-25 tuổi)',
    'parents': 'Phụ huynh',
    'teachers': 'Giáo viên',
    'adults': 'Người lớn (25-60 tuổi)',
    'elderly': 'Người cao tuổi (60+ tuổi)',
  };

  const renderConsultantItem = ({ item }) => {
    // Xử lý chuyên môn và nhóm tuổi
    let drugText = '';
    if (item.drugPreventionSpecialties && item.drugPreventionSpecialties.length > 0) {
      const first = DRUG_SPECIALTY_MAP[item.drugPreventionSpecialties[0]] || item.drugPreventionSpecialties[0];
      const rest = item.drugPreventionSpecialties.length - 1;
      drugText = rest > 0 ? `${first} +${rest}` : first;
    }
    let ageText = '';
    if (item.targetAgeGroups && item.targetAgeGroups.length > 0) {
      const first = AGE_GROUP_MAP[item.targetAgeGroups[0]] || item.targetAgeGroups[0];
      const rest = item.targetAgeGroups.length - 1;
      ageText = rest > 0 ? `${first} +${rest}` : first;
    }
    const avatarUrl = item.raw.userId?.avatarUrl;

    console.log('[ConsultationsScreen] render item:', item);
    return (
      <TouchableOpacity 
        style={styles.consultantItem}
        onPress={() => {
          console.log('[ConsultationsScreen] onPress item:', item);
          // Truyền consultationType và homeAddress khi chọn chuyên viên
          navigation.navigate('ConsultantDetail', { 
            consultant: item,
            consultationType: consultationType,
            homeAddress: homeAddress // Thêm homeAddress
          });
        }}
        activeOpacity={0.85}
      >
        <View style={styles.consultantAvatar}>
          {avatarUrl ? (
            <Image source={{ uri: avatarUrl }} style={{ width: 54, height: 54, borderRadius: 27 }} />
          ) : (
            <Text style={styles.avatarText}>{item.avatar}</Text>
          )}
        </View>
        <View style={styles.consultantInfo}>
          <Text style={styles.consultantName}>{item.name}</Text>
          <Text style={styles.consultantSpecialization}>{drugText}</Text>
          <Text style={styles.consultantSpecialization}>{ageText}</Text>
          <Text style={styles.consultantExperience}>{item.experience}</Text>
          <View style={styles.consultantMeta}>
            <Text style={styles.rating}>⭐ {item.rating}</Text>
            <View style={[
              styles.statusBadge,
              { backgroundColor: item.available ? '#4CAF50' : '#f44336' }
            ]}>
              <Text style={styles.statusText}>
                {item.available ? 'Có sẵn' : 'Bận'}
              </Text>
            </View>
          </View>
          {/* <View style={styles.consultantPrice}>
            <Text style={styles.priceText}>
              {item.sessionPrices?.inPerson?.amount
                ? item.sessionPrices.inPerson.amount.toLocaleString() + ' VND'
                : 'Chưa cập nhật'}
            </Text>
            <Text style={styles.priceLabel}>/ buổi tư vấn</Text>
          </View> */}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#4655b9" />
      <HeaderBack
        title="Tư vấn"
        subtitle={`Đặt lịch tư vấn với chuyên gia${consultationType ? ` - ${consultationType === 'in-person' ? 'Trực tiếp tại trung tâm' : consultationType === 'online' ? 'Online' : 'Tại nhà'}` : ''}`}
        onBack={() => navigation.goBack()}
      />
      
      {!consultationType ? (
        /* Chỉ hiển thị nút chọn hình thức tư vấn khi chưa có consultationType */
        <View style={styles.selectTypeContainer}>
          <Text style={styles.selectTypeText}>Chọn hình thức tư vấn</Text>
          <Text style={styles.selectTypeSubtext}>
            Vui lòng chọn hình thức tư vấn phù hợp với nhu cầu của bạn
          </Text>
          <TouchableOpacity 
            style={styles.selectTypeButton}
            onPress={() => navigation.navigate('SelectConsultationType')}
          >
            <Text style={styles.selectTypeButtonText}>Chọn hình thức</Text>
          </TouchableOpacity>
        </View>
      ) : (
        /* Hiển thị danh sách chuyên viên khi đã có consultationType */
        <>
          {/* Nút thay đổi hình thức tư vấn */}
          <View style={styles.changeTypeContainer}>
            <Text style={styles.changeTypeText}>
              Hình thức: {consultationType === 'in-person' ? 'Tại trung tâm' : consultationType === 'online' ? 'Online' : 'Tại nhà'}
            </Text>
            <TouchableOpacity 
              style={styles.changeTypeButton}
              onPress={() => {
                // Clear current consultation type to force re-selection
                navigation.navigate('SelectConsultationType', { 
                  clearCurrent: true 
                });
              }}
            >
              <Text style={styles.changeTypeButtonText}>Thay đổi</Text>
            </TouchableOpacity>
          </View>
          
          {loading ? (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
              <ActivityIndicator size="large" color="#4655b9" />
            </View>
          ) : error ? (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
              <Text style={{ color: 'red', fontSize: 16 }}>{error}</Text>
            </View>
          ) : (
            <FlatList
              data={consultants}
              renderItem={renderConsultantItem}
              keyExtractor={item => item.id}
              contentContainerStyle={styles.listContainer}
              showsVerticalScrollIndicator={false}
              refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
              }
              ListEmptyComponent={<Text style={{ textAlign: 'center', marginTop: 40 }}>Không có chuyên gia nào</Text>}
            />
          )}
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },

  listContainer: {
    padding: 10,
  },
  consultantItem: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    flexDirection: 'row',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  consultantAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#e8f5e8',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  avatarText: {
    fontSize: 30,
  },
  consultantInfo: {
    flex: 1,
  },
  consultantName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4A5568',
    marginBottom: 3,
  },
  consultantSpecialization: {
    fontSize: 14,
    color: '#4CAF50',
    marginBottom: 3,
  },
  consultantExperience: {
    fontSize: 12,
    color: '#718096',
    marginBottom: 8,
  },
  consultantMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rating: {
    fontSize: 12,
    color: '#FF9800',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 10,
    color: '#fff',
    fontWeight: 'bold',
  },
  consultantPrice: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  priceText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  priceLabel: {
    fontSize: 12,
    color: '#666',
  },
  selectTypeContainer: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    margin: 15,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  selectTypeText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4A5568',
    marginBottom: 10,
    textAlign: 'center',
  },
  selectTypeSubtext: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 15,
  },
  selectTypeButton: {
    backgroundColor: '#4655b9',
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 10,
  },
  selectTypeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  changeTypeContainer: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 12,
    margin: 15,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  changeTypeText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4A5568',
    marginBottom: 10,
    textAlign: 'center',
  },
  changeTypeButton: {
    backgroundColor: '#4655b9',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  changeTypeButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
});

export default ConsultationsScreen; 