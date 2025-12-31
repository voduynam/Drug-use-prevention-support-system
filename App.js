import React, { useContext, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthContext, AuthProvider } from './src/contexts/AuthContext';
import * as Linking from 'expo-linking';
import { Alert } from 'react-native';
import { useNavigationContainerRef } from '@react-navigation/native';
import { EnrolledCoursesProvider } from './src/contexts/EnrolledCoursesContext';

// Import screens
import WelcomeScreen from './src/screens/WelcomeScreen';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import AppNavigator from './src/navigation/AppNavigator';
import LoadingScreen from './src/components/LoadingScreen';
import CourseEnrollScreen from './src/screens/CourseEnrollScreen';

const Stack = createStackNavigator();

const Navigation = () => {
  const { isAuthenticated, isLoading } = useContext(AuthContext);

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator 
        initialRouteName={isAuthenticated ? "MainApp" : "Welcome"}
        screenOptions={{
          headerShown: false,
        }}
      >
        {!isAuthenticated ? (
          // Auth screens
          <>
            <Stack.Screen 
              name="Welcome" 
              component={WelcomeScreen}
            />
            <Stack.Screen 
              name="Login" 
              component={LoginScreen}
            />
            <Stack.Screen 
              name="Register" 
              component={RegisterScreen}
            />
            <Stack.Screen 
              name="CourseEnroll" 
              component={CourseEnrollScreen}
            />
          </>
        ) : (
          // Main app
          <Stack.Screen 
            name="MainApp" 
            component={AppNavigator}
          />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default function App() {
  const navigationRef = useNavigationContainerRef();

  useEffect(() => {
    const handleDeepLink = (event) => {
      const url = event.url;
      if (url.startsWith('wdpapp://payment/success')) {
        Alert.alert('Thanh toán thành công!', 'Cảm ơn bạn đã thanh toán.');
        setTimeout(() => {
          // Điều hướng về danh sách lịch hẹn hoặc màn hình thành công
          if (navigationRef.isReady()) {
            navigationRef.navigate('ConsultationsScreen', { paymentStatus: 'success' });
          }
        }, 2000);
      }
      if (url.startsWith('wdpapp://payment/cancel')) {
        Alert.alert('Thanh toán bị hủy', 'Bạn đã hủy thanh toán.');
        setTimeout(() => {
          if (navigationRef.isReady()) {
            navigationRef.navigate('ConsultationsScreen', { paymentStatus: 'cancel' });
          }
        }, 2000);
      }
    };
    const subscription = Linking.addEventListener('url', handleDeepLink);
    Linking.getInitialURL().then((url) => {
      if (url) handleDeepLink({ url });
    });
    return () => {
      subscription.remove();
    };
  }, [navigationRef]);
  return (
     <SafeAreaProvider>
      <AuthProvider>
        <EnrolledCoursesProvider> 
          <Navigation />
        </EnrolledCoursesProvider>
      </AuthProvider>
      <StatusBar style="auto" />
    </SafeAreaProvider>
  );
}
