import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const HeaderBack = ({ 
  title, 
  subtitle, 
  onBack, 
  rightComponent,
  gradientColors = ['#7e88ce', '#6b77c7', '#5966c0'],
  showSearch = false,
  onSearch
}) => {
  return (
    <LinearGradient
      colors={gradientColors}
      style={styles.header}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      <SafeAreaView style={styles.headerContent}>
        <View style={styles.headerTop}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={onBack}
          >
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          
          <Text style={styles.headerTitle}>{title}</Text>
          
          {rightComponent ? (
            rightComponent
          ) : showSearch ? (
            <TouchableOpacity style={styles.searchButton} onPress={onSearch}>
              <Ionicons name="search" size={24} color="#fff" />
            </TouchableOpacity>
          ) : (
            <View style={styles.placeholderButton} />
          )}
        </View>
        
        {subtitle && (
          <Text style={styles.headerSubtitle}>{subtitle}</Text>
        )}
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  header: {
    paddingTop: Platform.OS === 'ios' ? 0 : 5,
  },
  headerContent: {
    paddingHorizontal: 20,
    // paddingVertical: 5,
    marginBottom:-26
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  backButton: {
    padding: 5,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    flex: 1,
    textAlign: 'center',
  },
  searchButton: {
    padding: 5,
  },
  placeholderButton: {
    width: 34, // Same width as back button for centering
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#E3F2FD',
    textAlign: 'center',
  },
});

export default HeaderBack; 