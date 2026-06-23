import { useRouter } from "expo-router";
import { ArrowRight, Lock, Mail, Sparkles } from "lucide-react-native";
import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth } from "../config/firebase";

export default function Register() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!email || !password || !confirmPassword) {
      Alert.alert("Missing Fields", "Please fill out all the information.");
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert("Password Mismatch", "Passwords do not match.");
      return;
    }

    if (password.length < 6) {
      Alert.alert("Weak Password", "Password should be at least 6 characters.");
      return;
    }

    setLoading(true);

    try {
      await createUserWithEmailAndPassword(auth, email.trim(), password);
      
      Alert.alert("Success", "Account created! Welcome to the herd.");
      router.replace("/login");
    } catch (error: any) {
      let errorMessage = "Could not create duplicate account. Please try again.";
      
      if (error.code === "email-already-in-use") {
        errorMessage = "That email address is already in use!";
      } else if (error.code === "invalid-email") {
        errorMessage = "Please enter a valid email address.";
      } else if (error.code === "weak-password") {
        errorMessage = "The password is too weak.";
      }
      
      Alert.alert("Registration Failed", errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#FDFBF7" />
      
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardView}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.headerContainer}>
            <View style={styles.cowSpotDecorator}>
              <Sparkles size={24} color="#FFF" />
            </View>
            <Text style={styles.brandTitle}>
              join<Text style={styles.brandAccent}> us.</Text>
            </Text>
            <Text style={styles.brandSubtitle}>
              Create an account and start your daily habit into note.
            </Text>
          </View>

          <View style={styles.formContainer}>
            
            <Text style={styles.inputLabel}>Email Address</Text>
            <View style={styles.inputWrapper}>
              <Mail size={20} color="#A39E93" style={styles.inputIcon} />
              <TextInput
                placeholder="milkyway@farm.com"
                placeholderTextColor="#C2BDB1"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
                style={styles.input}
              />
            </View>

            <Text style={[styles.inputLabel, { marginTop: 18 }]}>Password</Text>
            <View style={styles.inputWrapper}>
              <Lock size={20} color="#A39E93" style={styles.inputIcon} />
              <TextInput
                placeholder="••••••••••••"
                placeholderTextColor="#C2BDB1"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
                autoCapitalize="none"
                style={styles.input}
              />
            </View>

            <Text style={[styles.inputLabel, { marginTop: 18 }]}>Confirm Password</Text>
            <View style={styles.inputWrapper}>
              <Lock size={20} color="#A39E93" style={styles.inputIcon} />
              <TextInput
                placeholder="••••••••••••"
                placeholderTextColor="#C2BDB1"
                secureTextEntry
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                autoCapitalize="none"
                style={styles.input}
              />
            </View>
              
            <Pressable 
              style={[styles.primaryButton, loading && styles.disabledButton]} 
              onPress={handleRegister}
              disabled={loading}
            >
              <Text style={styles.primaryButtonText}>
                {loading ? "Creating Account..." : "Register"}
              </Text>
              {!loading && <ArrowRight size={18} color="#FFF" />}
            </Pressable>

            <Pressable style={styles.signInButton} onPress={() => router.push("/login")}>
            <Text style={styles.switchModeText}>Already Have an Account? <Text style={styles.signInText}>Sign In</Text></Text>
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
    paddingTop: 20,
  },
  headerContainer: {
    alignItems: "center",
    marginBottom: 32,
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
    transform: [{ rotate: "15deg" }], 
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
  switchModeText: {
    marginTop: 24,
    textAlign: "center",
    color: "#736F66",
    fontSize: 14,
    fontWeight: "500",
  },
  signInButton: {
    marginTop: 4,
    padding: 8,
    alignItems: "center",
  },
  signInText: {
    color: "#FFB5C5", 
    fontSize: 15,
    fontWeight: "700",
  },
});