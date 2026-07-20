import { supabase } from '@/lib/supabase';
import AsyncStorage from '@react-native-async-storage/async-storage';
// Import useFocusEffect from expo-router
import { router, useFocusEffect } from 'expo-router';
import {
  Bell,
  Camera,
  ChevronRight,
  CircleHelp as HelpCircle,
  LogOut,
  MapPin,
  Settings,
  Shield,
  User
} from 'lucide-react-native';
import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const STORAGE_KEYS = {
  USER_DATA: '@user_data',
  USER_SESSION: '@user_session',
  USER_TOKEN: '@user_token',
};

// User data interface (unchanged)
interface UserData {
  id: string;
  email: string;
  fullName: string;
  firstName: string;
  lastName: string;
  avatarUrl: string;
  createdAt: string;
  lastSignIn: string;
}

export default function AccountScreen() {
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [displayName, setDisplayName] = useState('Guest User');

  // --- FIX APPLIED HERE ---
  // This hook will run the loadUserData function every time the screen comes into focus.
  // It also runs on the initial mount, so it replaces both of your previous useEffect hooks.
  useFocusEffect(
    useCallback(() => {
      loadUserData();
    }, [])
  );

  const loadUserData = async () => {
    try {
      setLoading(true);
      const userDataString = await AsyncStorage.getItem(STORAGE_KEYS.USER_DATA);

      if (userDataString) {
        const parsedData: UserData = JSON.parse(userDataString);
        setUserData(parsedData);

        // Set display name with fallback logic
        if (parsedData.fullName) {
          setDisplayName(parsedData.fullName);
        } else if (parsedData.firstName && parsedData.lastName) {
          setDisplayName(`${parsedData.firstName} ${parsedData.lastName}`);
        } else if (parsedData.firstName) {
          setDisplayName(parsedData.firstName);
        } else if (parsedData.email) {
          // Use email username as fallback
          setDisplayName(parsedData.email.split('@')[0]);
        }

        console.log('✅ User data loaded:', parsedData);
      } else {
        console.log('⚠️ No user data found in storage');
        setDisplayName('Guest User');
      }
    } catch (error) {
      console.error('❌ Error loading user data:', error);
    } finally {
      setLoading(false);
    }
  };

  // --- The rest of your component remains the same ---
  // (handleLogout, handleEditProfile, JSX, styles...)

  const handleLogout = async () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            try {
              await supabase.auth.signOut();
              await AsyncStorage.multiRemove([
                STORAGE_KEYS.USER_DATA,
                STORAGE_KEYS.USER_SESSION,
                STORAGE_KEYS.USER_TOKEN,
              ]);
              console.log('✅ Logged out successfully');
              router.replace('/(auth)/login');
            } catch (error) {
              console.error('❌ Logout error:', error);
              Alert.alert('Error', 'Failed to sign out. Please try again.');
            }
          },
        },
      ]
    );
  };

  const handleEditProfile = () => {
    Alert.alert('Coming Soon', 'Profile editing will be available soon!');
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#22C55E" />
          <Text style={styles.loadingText}>Loading profile...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>My Account</Text>
          {userData && (
            <Text style={styles.subtitle}>Manage your profile and settings</Text>
          )}
        </View>

        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatarContainer}>
            {userData?.avatarUrl ? (
              <Image 
                source={{ uri: userData.avatarUrl }} 
                style={styles.avatar}
              />
            ) : (
              <User size={32} color="#6B7280" strokeWidth={2} />
            )}
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{displayName}</Text>
            <Text style={styles.profileEmail}>
              {userData?.email || 'Not logged in'}
            </Text>
            {userData?.lastSignIn && (
              <Text style={styles.lastSignIn}>
                Last sign in: {new Date(userData.lastSignIn).toLocaleDateString()}
              </Text>
            )}
          </View>
          <TouchableOpacity 
            style={styles.editButton}
            onPress={handleEditProfile}
          >
            <Camera size={20} color="#22C55E" strokeWidth={2} />
          </TouchableOpacity>
        </View>

        {/* Account Settings Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account Settings</Text>
          <View style={styles.menuItems}>
            <TouchableOpacity style={styles.menuItem}>
              <View style={styles.menuItemLeft}>
                <Settings size={20} color="#6B7280" strokeWidth={2} />
                <Text style={styles.menuItemText}>Settings</Text>
              </View>
              <ChevronRight size={16} color="#9CA3AF" strokeWidth={2} />
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem}>
              <View style={styles.menuItemLeft}>
                <Bell size={20} color="#6B7280" strokeWidth={2} />
                <Text style={styles.menuItemText}>Notifications</Text>
              </View>
              <ChevronRight size={16} color="#9CA3AF" strokeWidth={2} />
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem}>
              <View style={styles.menuItemLeft}>
                <MapPin size={20} color="#6B7280" strokeWidth={2} />
                <Text style={styles.menuItemText}>Location Preferences</Text>
              </View>
              <ChevronRight size={16} color="#9CA3AF" strokeWidth={2} />
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem}>
              <View style={styles.menuItemLeft}>
                <Shield size={20} color="#6B7280" strokeWidth={2} />
                <Text style={styles.menuItemText}>Privacy & Security</Text>
              </View>
              <ChevronRight size={16} color="#9CA3AF" strokeWidth={2} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Support Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Support</Text>
          <View style={styles.menuItems}>
            <TouchableOpacity style={styles.menuItem}>
              <View style={styles.menuItemLeft}>
                <HelpCircle size={20} color="#6B7280" strokeWidth={2} />
                <Text style={styles.menuItemText}>Help & FAQ</Text>
              </View>
              <ChevronRight size={16} color="#9CA3AF" strokeWidth={2} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Logout Button */}
        <TouchableOpacity 
          style={styles.logoutButton} 
          onPress={handleLogout}
        >
          <LogOut size={20} color="#EF4444" strokeWidth={2} />
          <Text style={styles.logoutText}>Sign Out</Text>
        </TouchableOpacity>

        {/* Debug Info (Remove in production) */}
        
      </ScrollView>
    </SafeAreaView>
  );
}

// ... your styles object ...
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 100,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#6B7280',
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
  },
  profileCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  avatarContainer: {
    width: 60,
    height: 60,
    backgroundColor: '#F3F4F6',
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
    overflow: 'hidden',
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  profileEmail: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 2,
  },
  lastSignIn: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 2,
  },
  editButton: {
    width: 40,
    height: 40,
    backgroundColor: '#DCFCE7',
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  infoLabel: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 14,
    color: '#1F2937',
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
    marginLeft: 8,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  menuItems: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuItemText: {
    fontSize: 16,
    color: '#1F2937',
    marginLeft: 12,
    fontWeight: '500',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEF2F2',
    borderRadius: 12,
    padding: 16,
    marginTop: 16,
  },
  logoutText: {
    fontSize: 16,
    color: '#EF4444',
    fontWeight: '600',
    marginLeft: 8,
  },
  debugContainer: {
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    padding: 12,
    marginTop: 24,
  },
  debugTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  debugText: {
    fontSize: 11,
    color: '#6B7280',
    fontFamily: 'monospace',
    marginBottom: 4,
  },
});