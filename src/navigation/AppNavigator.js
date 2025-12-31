import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import BottomTabNavigator from './BottomTabNavigator';

// Import auth screens
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import BlogScreen from '../screens/BlogScreen';
import BlogDetailScreen from '../screens/BlogDetailScreen';
import CourseDetailScreen from '../screens/CourseDetailScreen';
import CourseEnrollScreen from '../screens/CourseEnrollScreen';
import ConsultantDetailScreen from '../screens/ConsultantDetailScreen';
import ConsultationsScreen from '../screens/ConsultationsScreen';
import SurveyDetailScreen from '../screens/SurveyDetailScreen';
import SurveyHistoryScreen from '../screens/SurveyHistoryScreen';
import PaymentManagementScreen from '../screens/PaymentManagementScreen';
import SurveyRecommendationScreen from '../screens/SurveyRecommendationScreen';
import ActivityHistoryScreen from '../screens/ActivityHistoryScreen';
import PaymentSuccessScreen from '../screens/PaymentSuccessScreen';
import PaymentCancelScreen from '../screens/PaymentCancelScreen';
import PayPalWebViewScreen from '../screens/PayPalWebViewScreen';
import ProgramDetailScreen from '../screens/ProgramDetailScreen';
import SurveyResultScreen from '../screens/SurveyResultScreen';
import RiskResultDetailScreen from '../screens/RiskResultDetailScreen';
import SelectConsultationTypeScreen from '../screens/SelectConsultationTypeScreen';
import EnterHomeAddressScreen from '../screens/EnterHomeAddressScreen';
import BookingPageScreen from '../screens/BookingPageScreen';
import MyRefundRequestsScreen from '../screens/MyRefundRequestsScreen';
import CreateRefundRequestScreen from '../screens/CreateRefundRequestScreen';
import ProgramListScreen from '../screens/ProgramListScreen';
import CoursesScreen from '../screens/CoursesScreen';
import CourseListScreen from '../screens/CourseListScreen';
import SurveysScreen from '../screens/SurveysScreen';

const Stack = createStackNavigator();

const AppNavigator = () => {
  return (
    <Stack.Navigator
      initialRouteName="MainTabs"
      screenOptions={{
        headerStyle: {
          backgroundColor: '#C5CAE9',
        },
        headerTintColor: '#4A5568',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}
    >
      <Stack.Screen 
        name="MainTabs" 
        component={BottomTabNavigator} 
        options={{ headerShown: false }}
      />
      <Stack.Screen 
        name="Login" 
        component={LoginScreen} 
        options={{ title: 'Đăng nhập' }}
      />
      <Stack.Screen 
        name="Register" 
        component={RegisterScreen} 
        options={{ title: 'Đăng ký' }}
      />
      <Stack.Screen 
        name="Blog" 
        component={BlogScreen} 
        options={{ headerShown: false }}
      />
      <Stack.Screen 
        name="BlogDetail" 
        component={BlogDetailScreen} 
        options={{ headerShown: false }}
      />
      <Stack.Screen 
        name="ProgramDetail" 
        component={ProgramDetailScreen} 
        options={{ headerShown: false }}
      />
      <Stack.Screen 
        name="CourseDetail" 
        component={CourseDetailScreen} 
        options={{ headerShown: false }}
      />
      <Stack.Screen 
        name="CourseEnroll" 
        component={CourseEnrollScreen} 
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="SurveyDetailScreen"
        component={SurveyDetailScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="SurveyResultScreen"
        component={SurveyResultScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="ConsultantDetail"
        component={ConsultantDetailScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Consultations"
        component={ConsultationsScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="SelectConsultationType"
        component={SelectConsultationTypeScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="EnterHomeAddress"
        component={EnterHomeAddressScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="BookingPage"
        component={BookingPageScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="PayPalWebView"
        component={PayPalWebViewScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="PaymentSuccess"
        component={PaymentSuccessScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="PaymentCancel"
        component={PaymentCancelScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen 
        name="SurveyRecommendation" 
        component={SurveyRecommendationScreen} 
        options={{ headerShown: false }}
      />
      <Stack.Screen 
        name="SurveyHistory" 
        component={SurveyHistoryScreen} 
        options={{ headerShown: false }} 
      />
      <Stack.Screen
        name="Surveys"
        component={SurveysScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="PaymentManagement"
        component={PaymentManagementScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="ActivityHistory"
        component={ActivityHistoryScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="RiskResultDetail"
        component={RiskResultDetailScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="MyRefundRequests"
        component={MyRefundRequestsScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="CreateRefundRequest"
        component={CreateRefundRequestScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="ProgramList"
        component={ProgramListScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Courses"
        component={CoursesScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="CourseList"
        component={CourseListScreen}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
};

export default AppNavigator;
