// import * as AuthSession from "expo-auth-session";
// import * as Google from "expo-auth-session/providers/google";
// import { Link, router } from "expo-router";
// import * as WebBrowser from "expo-web-browser";
// import { Eye, EyeOff, Lock, Mail } from "lucide-react-native";
// import React, { useEffect, useState } from "react";
// import {
//   Alert,
//   Image,
//   KeyboardAvoidingView,
//   Platform,
//   StyleSheet,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   View,
// } from "react-native";
// import { supabase } from "../../lib/supabase";
// WebBrowser.maybeCompleteAuthSession();

// export default function LoginScreen() {
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [showPassword, setShowPassword] = useState(false);
//   const [isLoading, setIsLoading] = useState(false);

//   const handleLogin = async () => {
//     if (!email || !password) {
//       Alert.alert("Error", "Please fill in all fields");
//       return;
//     }

//     setIsLoading(true);
//     const {data, error } = await supabase.auth.signInWithPassword({
//       email,
//       password,
//     });
//     console.log(data);
//     if (error) {
//       Alert.alert("Login Error", error.message);
//       setIsLoading(false);
//       return;
//     }
//     // Alert.alert("Success", "User Logged in successfully");
//     router.replace("/(tabs)/");
//     setIsLoading(false);
//   };

//   let redirectUri = AuthSession.makeRedirectUri({
//     path: "redirect",
//   });
//   redirectUri = "https://auth.expo.io/@pulilndu1/leafscan";

//   const [request, response, promptAsync] = Google.useAuthRequest({
//     clientId:
//       "648742039986-6rjnfu8l267m4eqmna2dmbji4h9m6ghj.apps.googleusercontent.com",
//     redirectUri,
//   });

//   useEffect(() => {
//     const exchangeToken = async () => {
//       if (response?.type === "success" && response.authentication) {
//         const { accessToken } = response.authentication;

//         const { data, error } = await supabase.auth.signInWithIdToken({
//           provider: "google",
//           token: accessToken,
//         });

//         if (error) {
//           console.log("Supabase sign-in error:", error.message);
//         } else {
//           console.log("Signed in with Google:", data?.user);
//         }
//       }
//     };

//     exchangeToken();
//   }, [response]);

//   return (
//     <KeyboardAvoidingView
//       style={styles.container}
//       behavior={Platform.OS === "ios" ? "padding" : "height"}
//     >
//       <View style={styles.content}>
//         <View style={styles.header}>
//           <View style={styles.logoContainer}>
//             <Image
//               source={require("../../assets/images/leafScan.png")}
//               style={{ width: 50, height: 50 }}
//             />
//           </View>
//           <Text style={styles.title}>LeafScan</Text>
//           <Text style={styles.subtitle}>Sign in to your LeafScan Account</Text>
//         </View>

//         <View style={styles.form}>
//           <View style={styles.inputContainer}>
//             <Mail size={20} color="#6B7280" style={styles.inputIcon} />
//             <TextInput
//               style={styles.input}
//               placeholder="Email address"
//               value={email}
//               onChangeText={setEmail}
//               keyboardType="email-address"
//               autoCapitalize="none"
//               autoComplete="email"
//             />
//           </View>

//           <View style={styles.inputContainer}>
//             <Lock size={20} color="#6B7280" style={styles.inputIcon} />
//             <TextInput
//               style={styles.input}
//               placeholder="Password"
//               value={password}
//               onChangeText={setPassword}
//               secureTextEntry={!showPassword}
//               autoComplete="password"
//             />
//             <TouchableOpacity
//               style={styles.eyeIcon}
//               onPress={() => setShowPassword(!showPassword)}
//             >
//               {showPassword ? (
//                 <EyeOff size={20} color="#6B7280" />
//               ) : (
//                 <Eye size={20} color="#6B7280" />
//               )}
//             </TouchableOpacity>
//           </View>
//           <Link href={"(auth)/forgot-password"} asChild>
//             <TouchableOpacity>
//               <Text>Forgot Password</Text>
//             </TouchableOpacity>
//           </Link>

//           <TouchableOpacity
//             style={[
//               styles.loginButton,
//               isLoading && styles.loginButtonDisabled,
//             ]}
//             onPress={handleLogin}
//             disabled={isLoading}
//           >
//             <Text style={styles.loginButtonText}>
//               {isLoading ? "Signing in..." : "Sign In"}
//             </Text>
//           </TouchableOpacity>

//           <TouchableOpacity
//             style={styles.googleButton}
//             onPress={() => {
//               promptAsync();
//             }}
//           >
//             <Image
//               source={require("../../assets/images/google.png")}
//               style={styles.googleIcon}
//             />
//             <Text style={styles.googleButtonText}>Sign up with Google</Text>
//           </TouchableOpacity>

//           <View style={styles.divider}>
//             <View style={styles.dividerLine} />
//             <Text style={styles.dividerText}>OR CONTINUE WITH</Text>
//             <View style={styles.dividerLine} />
//           </View>

//           <View style={styles.signupContainer}>
//             <Text style={styles.signupText}>Don&apos;t have an account? </Text>
//             <Link href="/(auth)/register" asChild>
//               <TouchableOpacity>
//                 <Text style={styles.signupLink}>Sign up</Text>
//               </TouchableOpacity>
//             </Link>
//           </View>
//           <View style={{ marginTop: 20 }}>
//             <Link href="/(tabs)/" asChild>
//               <TouchableOpacity style={styles.button}>
//                 <Text style={styles.text}>Continue as Guest</Text>
//               </TouchableOpacity>
//             </Link>
//           </View>
//         </View>
//       </View>
//     </KeyboardAvoidingView>
//   );
// }

import AsyncStorage from '@react-native-async-storage/async-storage';
import * as AuthSession from "expo-auth-session";
import * as Google from "expo-auth-session/providers/google";
import { Link, router } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { Eye, EyeOff, Lock, Mail } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import { supabase } from "../../lib/supabase";

WebBrowser.maybeCompleteAuthSession();

// Constants for AsyncStorage keys
const STORAGE_KEYS = {
  USER_DATA: '@user_data',
  USER_SESSION: '@user_session',
  USER_TOKEN: '@user_token',
};

// Helper function to store user data
const storeUserData = async (userData: any) => {
  try {
    const userInfo = {
      id: userData.user.id,
      email: userData.user.email,
      fullName: userData.user.user_metadata?.full_name || '',
      firstName: userData.user.user_metadata?.first_name || '',
      lastName: userData.user.user_metadata?.last_name || '',
      avatarUrl: userData.user.user_metadata?.avatar_url || '',
      createdAt: userData.user.created_at,
      lastSignIn: userData.user.last_sign_in_at,
    };

    // Store user data
    await AsyncStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(userInfo));
    
    // Store session data
    await AsyncStorage.setItem(STORAGE_KEYS.USER_SESSION, JSON.stringify(userData.session));
    
    // Store access token separately for easy access
    if (userData.session?.access_token) {
      await AsyncStorage.setItem(STORAGE_KEYS.USER_TOKEN, userData.session.access_token);
    }

    console.log('✅ User data stored successfully');
    return true;
  } catch (error) {
    console.error('❌ Error storing user data:', error);
    return false;
  }
};

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  useEffect(() => {
    const checkAuthStatus = async () => {
      try {
        const sessionString = await AsyncStorage.getItem(STORAGE_KEYS.USER_SESSION);
        
        if (sessionString) {
          console.log('✅ Found existing session, redirecting...');
          router.replace('/(tabs)/');
        } else {
          setIsCheckingAuth(false);
        }
      } catch (error) {
        console.error('❌ Error checking auth status:', error);
        setIsCheckingAuth(false);
      }
    };

    checkAuthStatus();
  }, []);


  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    setIsLoading(true);
    
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        Alert.alert("Login Error", error.message);
        setIsLoading(false);
        return;
      }

      // Store user data in AsyncStorage
      if (data) {
        console.log('📦 User data received');
        const stored = await storeUserData(data);
        
        if (stored) {
          router.replace("/(tabs)/");
        } else {
          Alert.alert("Warning", "Logged in but failed to store user data locally");
        }
      }
    } catch (error) {
      console.error('Login error:', error);
      Alert.alert("Error", "An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  let redirectUri = AuthSession.makeRedirectUri({
    path: "redirect",
  });
  redirectUri = "https://auth.expo.io/@pulilndu1/leafscan";

  const [request, response, promptAsync] = Google.useAuthRequest({
    clientId:
      "648742039986-6rjnfu8l267m4eqmna2dmbji4h9m6ghj.apps.googleusercontent.com",
    redirectUri,
  });

  useEffect(() => {
    const exchangeToken = async () => {
      if (response?.type === "success" && response.authentication) {
        const { accessToken } = response.authentication;

        const { data, error } = await supabase.auth.signInWithIdToken({
          provider: "google",
          token: accessToken,
        });

        if (error) {
          console.log("Supabase sign-in error:", error.message);
          Alert.alert("Error", "Failed to sign in with Google");
        } else {
          console.log("Signed in with Google:", data?.user);
          
          // Store Google user data
          if (data) {
            await storeUserData(data);
            router.replace("/(tabs)/");
          }
        }
      }
    };

    exchangeToken();
  }, [response]);

  if (isCheckingAuth) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#16a34a" />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={styles.content}>
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <Image
              source={require("../../assets/images/leafScan.png")}
              style={{ width: 50, height: 50 }}
            />
          </View>
          <Text style={styles.title}>LeafScan</Text>
          <Text style={styles.subtitle}>Sign in to your LeafScan Account</Text>
        </View>

        <View style={styles.form}>
          <View style={styles.inputContainer}>
            <Mail size={20} color="#6B7280" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Email address"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
            />
          </View>

          <View style={styles.inputContainer}>
            <Lock size={20} color="#6B7280" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoComplete="password"
            />
            <TouchableOpacity
              style={styles.eyeIcon}
              onPress={() => setShowPassword(!showPassword)}
            >
              {showPassword ? (
                <EyeOff size={20} color="#6B7280" />
              ) : (
                <Eye size={20} color="#6B7280" />
              )}
            </TouchableOpacity>
          </View>
          <View style={styles.forgotPasswordContainer}>
          <Link href={"(auth)/forgot-password"} asChild>
            <TouchableOpacity>
              <Text>Forgot Password</Text>
            </TouchableOpacity>
          </Link>
          </View>

          <TouchableOpacity
            style={[
              styles.loginButton,
              isLoading && styles.loginButtonDisabled,
            ]}
            onPress={handleLogin}
            disabled={isLoading}
          >
            <Text style={styles.loginButtonText}>
              {isLoading ? "Signing in..." : "Sign In"}
            </Text>
          </TouchableOpacity>

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>OR CONTINUE WITH</Text>
            <View style={styles.dividerLine} />
          </View>

          <View style={styles.signupContainer}>
            <Text style={styles.signupText}>Don&apos;t have an account? </Text>
            <Link href="/(auth)/register" asChild>
              <TouchableOpacity>
                <Text style={styles.signupLink}>Sign up</Text>
              </TouchableOpacity>
            </Link>
          </View>
          <View style={{ marginTop: 20 }}>
            <Link href="/(tabs)/" asChild>
              <TouchableOpacity style={styles.button}>
                <Text style={styles.text}>Continue as Guest</Text>
              </TouchableOpacity>
            </Link>
          </View>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoContainer: {
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#16a34a',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
  },
  form: {
    width: '100%',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  inputIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 14,
    color: '#1F2937',
  },
  eyeIcon: {
    padding: 4,
  },
  loginButton: {
    backgroundColor: '#16a34a',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 16,
  },
  loginButtonDisabled: {
    opacity: 0.6,
  },
  loginButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  googleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 16,
  },
  googleIcon: {
    width: 20,
    height: 20,
    marginRight: 8,
  },
  googleButtonText: {
    fontSize: 14,
    color: '#1F2937',
    fontWeight: '500',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 16,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#E5E7EB',
  },
  dividerText: {
    marginHorizontal: 16,
    fontSize: 12,
    color: '#6B7280',
  },
  signupContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  signupText: {
    fontSize: 14,
    color: '#6B7280',
  },
  signupLink: {
    fontSize: 14,
    color: '#16a34a',
    fontWeight: '600',
  },
  button: {
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#16a34a',
    alignItems: 'center',
  },
  text: {
    color: '#16a34a',
    fontSize: 14,
    fontWeight: '500',
  },
  forgotPasswordContainer: {
    width: '100%',
    alignItems: 'flex-end',
    marginBottom: 24, // Adds space before the login button
    marginTop: -8,   // Reduces space after the password input
  },
});

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: "#F8FAFC",
//   },
//   content: {
//     flex: 1,
//     paddingHorizontal: 24,
//     paddingTop: 80,
//     paddingBottom: 40,
//   },
//   header: {
//     alignItems: "center",
//     marginBottom: 48,
//   },
//   logoContainer: {
//     width: 80,
//     height: 80,
//     backgroundColor: "#DCFCE7",
//     borderRadius: 20,
//     alignItems: "center",
//     justifyContent: "center",
//     marginBottom: 16,
//   },
//   title: {
//     fontSize: 40,
//     fontWeight: "700",
//     color: "#388E3C",
//     marginBottom: 8,
//   },
//   subtitle: {
//     fontSize: 16,
//     color: "#6B7280",
//     textAlign: "center",
//   },
//   form: {
//     flex: 1,
//   },
//   inputContainer: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#FFFFFF",
//     borderRadius: 12,
//     marginBottom: 16,
//     paddingHorizontal: 16,
//     height: 56,
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: 1 },
//     shadowOpacity: 0.05,
//     shadowRadius: 2,
//     elevation: 1,
//   },
//   inputIcon: {
//     marginRight: 12,
//   },
//   input: {
//     flex: 1,
//     fontSize: 16,
//     color: "#1F2937",
//   },
//   eyeIcon: {
//     padding: 4,
//   },
//   loginButton: {
//     backgroundColor: "#388E3C",
//     borderRadius: 12,
//     height: 56,
//     alignItems: "center",
//     justifyContent: "center",
//     marginTop: 8,
//     shadowColor: "#388E3C",
//     shadowOffset: { width: 0, height: 4 },
//     shadowOpacity: 0.2,
//     shadowRadius: 8,
//     elevation: 4,
//   },
//   loginButtonDisabled: {
//     backgroundColor: "#9CA3AF",
//     shadowOpacity: 0,
//     elevation: 0,
//   },
//   loginButtonText: {
//     color: "#FFFFFF",
//     fontSize: 16,
//     fontWeight: "600",
//   },
//   divider: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginVertical: 32,
//   },
//   dividerLine: {
//     flex: 1,
//     height: 1,
//     backgroundColor: "#E5E7EB",
//   },
//   dividerText: {
//     marginHorizontal: 16,
//     color: "#6B7280",
//     fontSize: 14,
//   },
//   signupContainer: {
//     flexDirection: "row",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   signupText: {
//     color: "#6B7280",
//     fontSize: 16,
//   },
//   signupLink: {
//     color: "#22C55E",
//     fontSize: 16,
//     fontWeight: "600",
//   },
//   button: {
//     width: "100%",
//     backgroundColor: "#f3f4f6", // gray-100
//     paddingVertical: 12,
//     paddingHorizontal: 16,
//     borderRadius: 12,
//     borderWidth: 1,
//     borderColor: "#e5e7eb", // gray-200
//     alignItems: "center",
//   },
//   buttonPressed: {
//     backgroundColor: "#e5e7eb", // hover -> gray-200
//   },
//   text: {
//     color: "#374151", // gray-700
//     fontWeight: "600",
//     fontSize: 16,
//   },

//   googleButton: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "center",
//     backgroundColor: "#FFFFFF",
//     borderRadius: 12,
//     height: 56,
//     marginTop: 16,
//     borderWidth: 1,
//     borderColor: "#E5E7EB",
//   },
//   googleIcon: {
//     width: 24,
//     height: 24,
//     marginRight: 12,
//   },
//   googleButtonText: {
//     color: "#374151",
//     fontSize: 16,
//     fontWeight: "600",
//   },
// });
