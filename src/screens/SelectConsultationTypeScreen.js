import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, SafeAreaView } from 'react-native';
import HeaderBack from '../components/HeaderBack';

const CONSULTATION_TYPES = [
  { key: 'in-person', label: 'Tư vấn trực tiếp tại trung tâm' },
  { key: 'home', label: 'Tư vấn tại nhà' },
  { key: 'online', label: 'Tư vấn online' },
];

const SelectConsultationTypeScreen = ({ navigation, route }) => {
  const [selectedType, setSelectedType] = useState(null);
  
  // Check if we need to clear current consultation type
  const clearCurrent = route.params?.clearCurrent;

  const handleOptionSelect = (typeKey) => {
    console.log('Option selected:', typeKey);
    setSelectedType(typeKey);
  };

  const handleNext = () => {
    console.log('handleNext called, selectedType:', selectedType);
    
    if (!selectedType) {
      Alert.alert('Vui lòng chọn hình thức tư vấn!');
      return;
    }

    console.log('Navigating with type:', selectedType);
    
    if (selectedType === 'home') {
      // Nếu là tư vấn tại nhà, chuyển sang nhập địa chỉ trước
      navigation.navigate('EnterHomeAddress', {
        ...route.params,
        consultationType: selectedType,
        // Sau khi nhập địa chỉ xong, EnterHomeAddressScreen sẽ chuyển sang ConsultationsScreen
        nextScreen: 'Consultations',
      });
    } else {
      // Các hình thức khác chuyển thẳng sang danh sách chuyên viên
      console.log('Navigating to Consultations with params:', { consultationType: selectedType });
      // Replace instead of navigate to prevent back navigation to old consultation type
      navigation.replace('Consultations', { consultationType: selectedType });
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <HeaderBack title="Chọn hình thức tư vấn" onBack={() => navigation.goBack()} />
      <View style={styles.content}>
        <Text style={styles.title}>Chọn hình thức tư vấn</Text>
        {CONSULTATION_TYPES.map((type) => (
          <TouchableOpacity
            key={type.key}
            style={[styles.option, selectedType === type.key && styles.selectedOption]}
            onPress={() => handleOptionSelect(type.key)}
            activeOpacity={0.7}
          >
            <Text style={[styles.optionText, selectedType === type.key && styles.selectedOptionText]}>{type.label}</Text>
          </TouchableOpacity>
        ))}
        <TouchableOpacity 
          style={[styles.nextButton, !selectedType && styles.disabledButton]} 
          onPress={handleNext}
          activeOpacity={0.7}
        >
          <Text style={[styles.nextButtonText, !selectedType && styles.disabledButtonText]}>
            Tiếp tục
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#f8f9fa' 
  },
  content: {
    flex: 1,
    justifyContent: 'center', 
    alignItems: 'center', 
    paddingHorizontal: 20
  },
  title: { 
    fontSize: 22, 
    fontWeight: 'bold', 
    marginBottom: 32,
    textAlign: 'center'
  },
  option: {
    width: '100%',
    padding: 18,
    borderRadius: 12,
    backgroundColor: '#fff',
    marginBottom: 18,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  selectedOption: {
    borderColor: '#4655b9',
    backgroundColor: '#e8eaf6',
  },
  optionText: { 
    fontSize: 18, 
    color: '#333',
    textAlign: 'center'
  },
  selectedOptionText: {
    color: '#4655b9',
    fontWeight: 'bold'
  },
  nextButton: {
    marginTop: 30,
    backgroundColor: '#4655b9',
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 10,
    width: '100%',
    alignItems: 'center'
  },
  disabledButton: {
    backgroundColor: '#ccc',
  },
  nextButtonText: { 
    color: '#fff', 
    fontSize: 18, 
    fontWeight: 'bold' 
  },
  disabledButtonText: {
    color: '#999',
  },
});

export default SelectConsultationTypeScreen; 