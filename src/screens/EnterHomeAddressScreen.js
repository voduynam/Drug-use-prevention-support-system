import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  SafeAreaView,
} from 'react-native';
import DropDownPicker from 'react-native-dropdown-picker';
import HeaderBack from '../components/HeaderBack';

const EnterHomeAddressScreen = ({ navigation, route }) => {
  const [provinces, setProvinces] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [wards, setWards] = useState([]);
  
  // Dropdown states
  const [provinceOpen, setProvinceOpen] = useState(false);
  const [districtOpen, setDistrictOpen] = useState(false);
  const [wardOpen, setWardOpen] = useState(false);
  
  const [selectedProvince, setSelectedProvince] = useState(null);
  const [selectedDistrict, setSelectedDistrict] = useState(null);
  const [selectedWard, setSelectedWard] = useState(null);
  const [street, setStreet] = useState('');
  const [fullAddress, setFullAddress] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProvinces();
  }, []);

  useEffect(() => {
    if (selectedProvince) {
      fetchDistricts(selectedProvince);
      setSelectedDistrict(null);
      setSelectedWard(null);
      setDistricts([]);
      setWards([]);
    }
  }, [selectedProvince]);

  useEffect(() => {
    if (selectedDistrict) {
      fetchWards(selectedDistrict);
      setSelectedWard(null);
      setWards([]);
    }
  }, [selectedDistrict]);

  useEffect(() => {
    if (selectedProvince && selectedDistrict && selectedWard && street) {
      const address = `${street}, ${selectedWard.name}, ${selectedDistrict.name}, ${selectedProvince.name}`;
      setFullAddress(address);
    }
  }, [selectedProvince, selectedDistrict, selectedWard, street]);

  const fetchProvinces = async () => {
    try {
      setLoading(true);
      const response = await fetch('https://provinces.open-api.vn/api/p/');
      const data = await response.json();
      const formattedProvinces = data.map(province => ({
        label: province.name,
        value: province.code,
        ...province
      }));
      setProvinces(formattedProvinces);
    } catch (error) {
      console.error('Error fetching provinces:', error);
      Alert.alert('Lỗi', 'Không thể tải danh sách tỉnh/thành phố');
    } finally {
      setLoading(false);
    }
  };

  const fetchDistricts = async (province) => {
    try {
      const response = await fetch(`https://provinces.open-api.vn/api/p/${province.value}?depth=2`);
      const data = await response.json();
      const formattedDistricts = data.districts.map(district => ({
        label: district.name,
        value: district.code,
        ...district
      }));
      setDistricts(formattedDistricts);
    } catch (error) {
      console.error('Error fetching districts:', error);
      Alert.alert('Lỗi', 'Không thể tải danh sách quận/huyện');
    }
  };

  const fetchWards = async (district) => {
    try {
      const response = await fetch(`https://provinces.open-api.vn/api/d/${district.value}?depth=2`);
      const data = await response.json();
      const formattedWards = data.wards.map(ward => ({
        label: ward.name,
        value: ward.code,
        ...ward
      }));
      setWards(formattedWards);
    } catch (error) {
      console.error('Error fetching wards:', error);
      Alert.alert('Lỗi', 'Không thể tải danh sách phường/xã');
    }
  };

  const handleNext = () => {
    if (!selectedProvince || !selectedDistrict || !selectedWard || !street.trim()) {
      Alert.alert('Lỗi', 'Vui lòng điền đầy đủ thông tin địa chỉ');
      return;
    }

    const homeAddress = {
      province: selectedProvince,
      district: selectedDistrict,
      ward: selectedWard,
      street: street.trim(),
      fullAddress: fullAddress
    };

    // Nếu có nextScreen là 'Consultations', chuyển sang ConsultationsScreen với consultationType + homeAddress
    if (route.params?.nextScreen === 'Consultations') {
      navigation.replace('Consultations', {
        ...route.params,
        homeAddress,
      });
    } else {
      // Mặc định: quay về BookingPage
      navigation.navigate('BookingPage', {
        ...route.params,
        homeAddress
      });
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <HeaderBack title="Nhập địa chỉ" onBack={() => navigation.goBack()} />
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Đang tải dữ liệu...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <HeaderBack title="Nhập địa chỉ" onBack={() => navigation.goBack()} />
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Nhập địa chỉ tư vấn tại nhà</Text>
        
        <View style={[styles.fieldBox, { zIndex: 3000 }]}>
          <Text style={styles.label}>Tỉnh/Thành phố</Text>
          <DropDownPicker
            open={provinceOpen}
            value={selectedProvince?.value}
            items={provinces}
            setOpen={setProvinceOpen}
            setValue={(callback) => {
              const value = callback(selectedProvince?.value);
              const selected = provinces.find(p => p.value === value);
              setSelectedProvince(selected);
            }}
            setItems={setProvinces}
            placeholder="Chọn Tỉnh/Thành phố"
            style={styles.dropdown}
            dropDownContainerStyle={styles.dropdownContainer}
            listMode="SCROLLVIEW"
            scrollViewProps={{
              nestedScrollEnabled: true,
            }}
          />
        </View>

        <View style={[styles.fieldBox, { zIndex: 2000 }]}>
          <Text style={styles.label}>Quận/Huyện</Text>
          <DropDownPicker
            open={districtOpen}
            value={selectedDistrict?.value}
            items={districts}
            setOpen={setDistrictOpen}
            setValue={(callback) => {
              const value = callback(selectedDistrict?.value);
              const selected = districts.find(d => d.value === value);
              setSelectedDistrict(selected);
            }}
            setItems={setDistricts}
            placeholder="Chọn Quận/Huyện"
            style={styles.dropdown}
            dropDownContainerStyle={styles.dropdownContainer}
            listMode="SCROLLVIEW"
            scrollViewProps={{
              nestedScrollEnabled: true,
            }}
            disabled={districts.length === 0}
          />
        </View>

        <View style={[styles.fieldBox, { zIndex: 1000 }]}>
          <Text style={styles.label}>Phường/Xã</Text>
          <DropDownPicker
            open={wardOpen}
            value={selectedWard?.value}
            items={wards}
            setOpen={setWardOpen}
            setValue={(callback) => {
              const value = callback(selectedWard?.value);
              const selected = wards.find(w => w.value === value);
              setSelectedWard(selected);
            }}
            setItems={setWards}
            placeholder="Chọn Phường/Xã"
            style={styles.dropdown}
            dropDownContainerStyle={styles.dropdownContainer}
            listMode="SCROLLVIEW"
            scrollViewProps={{
              nestedScrollEnabled: true,
            }}
            disabled={wards.length === 0}
          />
        </View>

        <View style={styles.fieldBox}>
          <Text style={styles.label}>Số nhà, tên đường</Text>
          <TextInput
            style={styles.input}
            placeholder="Số nhà, tên đường..."
            value={street}
            onChangeText={setStreet}
          />
        </View>

        {fullAddress && (
          <View style={styles.previewBox}>
            <Text style={styles.previewLabel}>Địa chỉ đầy đủ:</Text>
            <Text style={styles.previewText}>{fullAddress}</Text>
          </View>
        )}

        <TouchableOpacity style={styles.button} onPress={handleNext}>
          <Text style={styles.buttonText}>Tiếp tục</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    // padding: 20, // REMOVED
  },
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 30,
    textAlign: 'center',
  },
  fieldBox: {
    marginBottom: 20,
    // zIndex: 1000, // Important for dropdowns - REMOVED
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  dropdown: {
    backgroundColor: '#fff',
    borderColor: '#ddd',
    borderWidth: 1,
    borderRadius: 8,
    minHeight: 50,
  },
  dropdownContainer: {
    backgroundColor: '#fff',
    borderColor: '#ddd',
    borderWidth: 1,
    borderRadius: 8,
    maxHeight: 200,
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 15,
    fontSize: 16,
    minHeight: 50,
  },
  previewBox: {
    backgroundColor: '#e8f4fd',
    padding: 15,
    borderRadius: 8,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#007AFF',
  },
  previewLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007AFF',
    marginBottom: 5,
  },
  previewText: {
    fontSize: 16,
    color: '#333',
    lineHeight: 22,
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 40,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
});

export default EnterHomeAddressScreen; 