import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

// Import screens
import HomeScreen from '../screens/HomeScreen';
import CourseListScreen from '../screens/CourseListScreen';
import ConsultationsScreen from '../screens/ConsultationsScreen';
import SurveysScreen from '../screens/SurveysScreen';
import ProfileScreen from '../screens/ProfileScreen';
import ProgramListScreen from '../screens/ProgramListScreen';
import SelectConsultationTypeScreen from '../screens/SelectConsultationTypeScreen';
import MyRefundRequestsScreen from '../screens/MyRefundRequestsScreen';
import { useNavigation } from '@react-navigation/native';

const Tab = createBottomTabNavigator();

const BottomTabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'Home') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Courses') {
            iconName = focused ? 'school' : 'school-outline';
          } else if (route.name === 'Consultations') {
            iconName = focused ? 'people' : 'people-outline';
          } else if (route.name === 'Surveys') {
            iconName = focused ? 'clipboard' : 'clipboard-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#4A5568',
        tabBarInactiveTintColor: '#718096',
        tabBarStyle: {
          backgroundColor: '#C5CAE9',
          borderTopWidth: 1,
          borderTopColor: '#E2E8F0',
          height: 80,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
        headerStyle: {
          backgroundColor: '#C5CAE9',
        },
        headerTintColor: '#4A5568',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      })}
    >
      <Tab.Screen 
        name="Home" 
        component={HomeScreen} 
        options={{ 
          title: 'Trang chủ',
          headerShown: false
        }} 
      />
      <Tab.Screen 
        name="Courses" 
        component={CourseListScreen} 
        options={{ 
          title: 'Khóa học',
          headerShown: false
        }} 
      />
      <Tab.Screen 
        name="Programs" 
        component={ProgramListScreen} 
        options={{ 
          title: 'Chương trình',
          headerShown: false,
          tabBarIcon: ({ focused, color, size }) => (
            <Ionicons name={focused ? 'albums' : 'albums-outline'} size={size} color={color} />
          ),
        }} 
      />
      <Tab.Screen 
        name="Consultations" 
        component={ConsultationsScreen} 
        options={{ 
          title: 'Tư vấn',
          headerShown: false
        }} 
      />
      <Tab.Screen 
        name="Surveys" 
        component={SurveysScreen} 
        options={{ 
          title: 'Đánh giá',
          headerShown: false
        }} 
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileScreen} 
        options={{ 
          title: 'Hồ sơ',
          headerShown: false
        }} 
      />
    </Tab.Navigator>
  );
};

export default BottomTabNavigator; 