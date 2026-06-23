import * as WebBrowser from "expo-web-browser";
import { FacebookAuthProvider, signInWithCredential } from "firebase/auth";
import { ArrowRight, Lock, Mail, Sparkles } from "lucide-react-native";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native";
WebBrowser.maybeCompleteAuthSession();

import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { sendPasswordResetEmail, signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../config/firebase";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  
      const handleAuthAction = async () => {
        if (!email) {
          Alert.alert("Missing Fields", "Please enter your email address.");
          return;
        }
      
        setLoading(true);
      
        try {
          const cleanEmail = email.trim();
      
          if (isForgotPassword) {
            await sendPasswordResetEmail(auth, cleanEmail);
            Alert.alert(
              "Success",
              `A password reset link has been sent to ${cleanEmail}. Please check your email inbox.`
            );
            setIsForgotPassword(false); 
          } else {
            if (!password) {
              Alert.alert("Missing Fields", "Please enter your password.");
              setLoading(false);
              return;
            }
      
            const userCredential = await signInWithEmailAndPassword(auth, cleanEmail, password);
            
            if (userCredential.user) {
              console.log("LOGIN SUCCESSFUL!");
              await AsyncStorage.setItem("isLoggedIn", "true");
              router.replace("/(tabs)");
            }
          }
        } 
        catch (error: any) {
          let errorMessage = "An error occurred. Please try again.";
          
          if (
            error.code === "auth/user-not-found" || 
            error.code === "auth/wrong-password" || 
            error.code === "auth/invalid-credential"
          ) {
            errorMessage = "Invalid email or password credentials.";
          } else if (error.code === "auth/invalid-email") {
            errorMessage = "Please enter a valid email address.";
          }
          
          Alert.alert("Authentication Failed", errorMessage);
        } finally {
          setLoading(false);
        }
      };

      const handleFacebookLogin = async () => {
        setLoading(true);
        const FACEBOOK_APP_ID = "";
        const redirectUrl = "https://diginote-ce4e1.firebaseapp.com/__/auth/handler";
        const authUrl = `https://www.facebook.com/v18.0/dialog/oauth?client_id=${FACEBOOK_APP_ID}&redirect_uri=${encodeURIComponent(redirectUrl)}&response_type=token&scope=public_profile,email`;
        try {
          const result = await WebBrowser.openAuthSessionAsync(authUrl, redirectUrl);
    
          if (result.type === "success" && result.url) {
            const rawUrl = result.url;
            const regex = /access_token=([^&]+)/;
            const matches = rawUrl.match(regex);
    
            if (matches && matches[1]) {
              const accessToken = matches[1];
              const credential = FacebookAuthProvider.credential(accessToken);
              
              await signInWithCredential(auth, credential);
              Alert.alert("Welcome!", "Logged in successfully with Facebook! Finally");
            } else {
              Alert.alert("Sipyat", "Dili makuha ang token gikan sa Facebook page.");
            }
          }
        } catch (error) {
          Alert.alert("Error", "Naay nahitabong sayop sa pag-authenticate.");
        } finally {
          setLoading(false);
        }};

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#FDFBF7" />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardView}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          
          <View style={styles.headerContainer}>
            <View style={styles.cowSpotDecorator}>
              <Sparkles size={24} color="#FFF" />
            </View>
            <Text style={styles.brandTitle}>
              moo<Text style={styles.brandAccent}>mood.</Text>
            </Text>
            <Text style={styles.brandSubtitle}>
              {isForgotPassword 
                ? "Don't worry, we'll herd your password back!" 
                : "Track your daily routine, companion style."}
            </Text>
          </View>

          <View style={styles.formContainer}>
            <Text style={styles.inputLabel}>Email Address</Text>
            <View style={styles.inputWrapper}>
              <Mail size={20} color="#A39E93" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="milkyway@farm.com"
                placeholderTextColor="#C2BDB1"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
              />
            </View>

            {!isForgotPassword && (
              <>
                <View style={styles.passwordLabelRow}>
                  <Text style={styles.inputLabel}>Password</Text>
                  <Pressable onPress={() => setIsForgotPassword(true)}>
                    <Text style={styles.forgotPasswordLink}>Forgot?</Text>
                  </Pressable>
                </View>
                <View style={styles.inputWrapper}>
                  <Lock size={20} color="#A39E93" style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="••••••••••••"
                    placeholderTextColor="#C2BDB1"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                    autoCapitalize="none"
                  />
                </View>
              </>
            )}

              <View style={styles.dividerContainer}>
                <View style={styles.dividerRow}>
                  <View style={styles.line} />
                  <Text style={styles.dividerText}>or continue with</Text>
                  <View style={styles.line} />
                </View>

                <Pressable 
                  disabled={loading} 
                  style={[loading && styles.disabledButton]} 
                  onPress={handleFacebookLogin}
                >
                  {loading ? (
                    <ActivityIndicator color="#2B2A27" />
                  ) : (
                    
                    <Image source={require("@/components/icon-facebook.png")} style = {styles.facebookButton}/>
                  )}
                </Pressable>
              </View>

            <Pressable 
              style={[styles.primaryButton, loading && styles.disabledButton]} 
              onPress={handleAuthAction}
              disabled={loading}
            >
              <Text style={styles.primaryButtonText}>
                {loading ? "Processing..." : isForgotPassword ? "Send Reset Link" : "Sign In"}
              </Text>
              {!loading && <ArrowRight size={18} color="#FFF" />}
            </Pressable>

            <Pressable onPress={() => router.push("/register")}
              style={styles.switchModeContainer}
            >
              <Text style={styles.switchModeText}>
                Don't have an account?
                <Text style={styles.signupHighlight}>Sign up</Text>
              </Text>
            </Pressable>
          
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FDFBF7", 
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 28,
    justifyContent: "center",
    paddingBottom: 40,
  },
  headerContainer: {
    alignItems: "center",
    marginBottom: 40,
  },
  cowSpotDecorator: {
    width: 65,
    height: 60,
    backgroundColor: "#2B2A27", 
    borderRadius: 30,
    borderTopLeftRadius: 12, 
    borderBottomRightRadius: 15,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
    transform: [{ rotate: "-10deg" }],
  },
  brandTitle: {
    fontSize: 36,
    fontWeight: "900",
    color: "#2B2A27", 
    letterSpacing: -1,
  },
  brandAccent: {
    color: "#FFB5C5", 
  },
  brandSubtitle: {
    fontSize: 14,
    color: "#736F66",
    textAlign: "center",
    marginTop: 8,
    lineHeight: 20,
    paddingHorizontal: 20,
  },
  formContainer: {
    width: "100%",
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: "700",
    color: "#2B2A27",
    marginBottom: 8,
  },
  passwordLabelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 18,
    marginBottom: 8,
  },
  forgotPasswordLink: {
    fontSize: 13,
    fontWeight: "600",
    color: "#FFB5C5", 
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F4F1EA", 
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 56,
    borderWidth: 1,
    borderColor: "#EAE5DA",
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    color: "#2B2A27",
    fontSize: 15,
    fontWeight: "500",
  },
  primaryButton: {
    backgroundColor: "#2B2A27", 
    height: 56,
    borderRadius: 100,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    marginTop: 32,
    shadowColor: "#2B2A27",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
  disabledButton: {
    opacity: 0.6,
  },
  primaryButtonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "700",
  },
  switchModeContainer: {
    marginTop: 24,
    alignItems: "center",
  },
  switchModeText: {
    color: "#736F66",
    fontSize: 14,
    fontWeight: "500",
  },
  signupHighlight: {
    color: "#FFB5C5",
    fontWeight: "700",
  },
  dividerContainer: {
    marginTop: 28,
    width: "100%",
  },
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: "#EAE5DA", 
  },
  dividerText: {
    color: "#736F66",
    fontSize: 13,
    fontWeight: "500",
    paddingHorizontal: 12,
  },
  facebookButton: {
    alignSelf: "center",
  },
});