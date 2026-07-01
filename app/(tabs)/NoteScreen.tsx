import * as ImagePicker from "expo-image-picker";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";

import { auth, database } from "@/config/firebase";
import { Ionicons } from "@expo/vector-icons";
import { push, ref, set, update } from "firebase/database";
import {
  ActivityIndicator,
  Image,
  ImageBackground,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function NoteScreen() {
  const { drawing, note } = useLocalSearchParams();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [isSecret, setIsSecret] = useState(false);
  
  const [isEraseModalVisible, setIsEraseModalVisible] = useState(false);

  let existingNote = null;
  try {
    existingNote = typeof note === "string" ? JSON.parse(note) : null;
  } catch (e) {
    console.log("JSON PARSE ERROR:", e);
  }

  const triggerClearFields = () => {
    setIsEraseModalVisible(true);
  };

  const handleEraseAll = () => {
    setTitle("");   
    setContent(""); 
    setImage(null);  
    setIsEraseModalVisible(false); 
  };

  const API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY;

  const saveNote = async () => {
    if (!title && !content) {
      alert("Palihug pagbutang og title o content.");
      return;
    }
  
    try {
      const userId = auth.currentUser?.uid || "anonymous_user";
      const now = Date.now();
  
      if (existingNote) {
        const noteRef = ref(database, `users/${userId}/notes/${existingNote.id}`);
        await update(noteRef, {
          title,
          content,
          image, 
          isSecret, 
          updatedAt: now,
        });
        
        console.log("🔥 REMOTE REALTIME DB: Existing note updated successfully!");
      } else {
        const notesListRef = ref(database, `users/${userId}/notes`);
        const newNoteRef = push(notesListRef);
        const newNoteId = newNoteRef.key;
        
        await set(newNoteRef, {
          id: newNoteId,
          title,
          content,
          image,
          isSecret, 
          createdAt: now,
          updatedAt: now,
        });

        if (drawing && typeof drawing === "string") {
          const drawingRef = ref(database, `users/${userId}/drawings/${newNoteId}`);
          await set(drawingRef, {
            id: `draw_${newNoteId}`,
            noteId: newNoteId,
            svgOrBase64: drawing,
            createdAt: now
          });
          console.log("🎨 REMOTE REALTIME DB: Drawing attachment synced online!");
        }
  
        console.log("🔥 REMOTE REALTIME DB: New note created successfully!");
      }
  
      router.back();
    } catch (error) {
      console.error("DATABASE SYNC ERROR (FIREBASE REALTIME):", error);
      alert("Naay sipyat sa pag-save. Palihug i-check ang internet connection.");
    }
  };

  const summarizeText = async (text: string) => {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key=${API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: `Summarize this note beautifully and concisely:\n\n${text}` }] }],
          }),
        }
      );
      const data = await res.json();
      if (data.error) return `Error: ${data.error.message}`;
      return data?.candidates?.[0]?.content?.parts?.[0]?.text || "No response";
    } catch (error) {
      console.error("FETCH ERROR:", error);
      return null;
    }
  };

  const generateTitle = async (text: string) => {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key=${API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: `Generate a short, catchy title (maximum 5 words) for this note content. Do not include quotes around it:\n\n${text}` }] }],
          }),
        }
      );
      const data = await res.json();
      if (data.error) return `Error: ${data.error.message}`;
      return data?.candidates?.[0]?.content?.parts?.[0]?.text || "No response";
    } catch (error) {
      console.error("FETCH ERROR:", error);
      return null;
    }
  };

  const handleSummarize = async () => {
    if (!content) return;
    setIsAiLoading(true);
    const result = await summarizeText(content);
    if (result) setContent(result);
    setIsAiLoading(false); 
  };

  const handleGenerateTitle = async () => {
    if (!content) return;
    setIsAiLoading(true); 
    const result = await generateTitle(content);
    if (result) setTitle(result.trim());
    setIsAiLoading(false);
  };

  useEffect(() => {
    if (existingNote) {
      setTitle(existingNote.title || "");
      setContent(existingNote.content || "");
      setImage(existingNote.image || null);
      setIsSecret(existingNote.isSecret || false); 
    } else {
      setTitle("");
      setContent("");
      setImage(null);
      setIsSecret(false); 
    }
  }, [note]);
  
  useEffect(() => {
    if (drawing && typeof drawing === "string") {
      setImage(drawing);
    }
  }, [drawing]);
  
  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
    });
    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  return (
    <ImageBackground 
      source={require('../../assets/cow-bg.jpeg')} 
      style={styles.backgroundImage}
      resizeMode="cover"
    >
      <StatusBar barStyle="dark-content" translucent={true} backgroundColor="transparent" />
      
      <KeyboardAvoidingView 
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.container}>
          <View style={styles.headerContainer}>
            <Text style={styles.header}>{existingNote ? "Edit Note" : "New Thought"}</Text>
            <TouchableOpacity style={styles.imageBtn} onPress={pickImage}>
              <Ionicons name="image-outline" size={16} color="black" style={{ marginRight: 4 }} />
              <Text style={styles.imageBtnText}>Add Media</Text>
            </TouchableOpacity>
          </View>
  
          <View style={styles.aiBar}>
            <TouchableOpacity style={styles.aiBtn} onPress={handleGenerateTitle}>
              <Text style={styles.aiText}>🧠 Auto Title</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.aiBtn} onPress={handleSummarize}>
              <Text style={styles.aiText}>✨ Summarize</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity 
            style={[styles.hideToggleRow, isSecret && styles.hideToggleRowActive]} 
            onPress={() => setIsSecret(!isSecret)}
          >
            <Ionicons 
              name={isSecret ? "lock-closed" : "lock-open-outline"} 
              size={18} 
              color={isSecret ? "#FFFFFF" : "#7A6F62"} 
            />
            <Text style={[styles.hideToggleText, isSecret && styles.hideToggleTextActive]}>
              {isSecret ? "Secret Pasture (Hidden) 🔒" : "General Herd (Visible) 🌾"}
            </Text>
          </TouchableOpacity>
  
          <TextInput
            placeholder="Title your thought..."
            placeholderTextColor="#C2B8AD"
            value={title}
            onChangeText={setTitle}
            style={styles.titleInput}
          />
  
          <TextInput
            placeholder="Start writing here..."
            placeholderTextColor="#C2B8AD"
            value={content}
            onChangeText={setContent}
            multiline
            style={styles.contentInput}
          />
  
          {image && (
            <View style={styles.imageWrapper}>
              <Image source={{ uri: image }} style={styles.image} />
              <TouchableOpacity style={styles.removeImageBtn} onPress={() => setImage(null)}>
                <Ionicons name="close" size={16} color="#FFF" />
              </TouchableOpacity>
            </View>
          )}
  
          <View style={styles.footerActions}>
            <TouchableOpacity onPress={triggerClearFields} style={styles.clearButton}>
              <Text style={{ color: '#E9787C', fontWeight: "600", fontSize: 13 }}>Erase All</Text>
            </TouchableOpacity>
  
            <TouchableOpacity style={styles.saveButton} onPress={saveNote}>
              <Text style={styles.buttonText}>Save Note</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
  
      <Modal
        animationType="fade"
        transparent={true}
        visible={isEraseModalVisible}
        onRequestClose={() => setIsEraseModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.alertIconWrapper}>
              <Ionicons name="trash-outline" size={28} color="#E9787C" />
            </View>
            <Text style={styles.modalTitle}>Erase Everything?</Text>
            <Text style={styles.modalSubtitle}>Are you really sure you want to delete all the contents of this note?</Text>
            
            <View style={styles.modalButtonsRow}>
              <TouchableOpacity 
                style={styles.modalCancelBtn} 
                onPress={() => setIsEraseModalVisible(false)}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.modalDeleteBtn} 
                onPress={handleEraseAll}
              >
                <Text style={styles.modalDeleteText}>Erase All</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {isAiLoading && (
        <View style={styles.loadingOverlay}>
          <View style={styles.loadingCard}>
            <ActivityIndicator size="large" color="#2B2621" />
            <Text style={styles.loadingText}>AI is grazing the fields... 🌾🐄</Text>
          </View>
        </View>
      )}
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  backgroundImage: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  container: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  headerContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  header: {
    fontSize: 24,
    fontWeight: "700",
    color: "#2B2621",
  },
  imageBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: "#F4EFE6",
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E3DCD0',
    elevation: 3,
  },
  imageBtnText: {
    color: "black",
    fontSize: 13,
    fontWeight: "600",
  },
  aiBar: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 20,
  },
  aiBtn: {
    flex: 1,
    backgroundColor: "#FFFFFF", 
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: "center",
    borderWidth: 1.2,
    borderColor: "#E3DCD0",
    elevation: 4,
  },
  aiText: {
    color: "#2B2621",
    fontSize: 13,
    fontWeight: "700",
  },
  titleInput: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1.2,
    borderColor: "#E3DCD0",
    padding: 14,
    borderRadius: 14,
    marginBottom: 14,
    fontSize: 18,
    fontWeight: "700",
    color: "#2B2621", 
    elevation: 2,
  },
  contentInput: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1.2,
    borderColor: "#E3DCD0",
    padding: 14,
    borderRadius: 16,
    height: 300,
    textAlignVertical: "top",
    fontSize: 15,
    lineHeight: 22,
    color: "#2B2621", 
    elevation: 2,
  },
  imageWrapper: {
    position: "relative",
    marginVertical: 16,
    elevation: 4,
  },
  image: {
    width: "100%",
    height: 250,
    borderRadius: 16,
  },
  removeImageBtn: {
    position: "absolute",
    top: 10,
    right: 10,
    backgroundColor: "rgba(43, 38, 33, 0.8)",
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  footerActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 24,
  },
  clearButton: {
    backgroundColor: "#F4EFE6", 
    borderColor: '#E3DCD0',
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 14,
    elevation: 2,
  },
  saveButton: {
    backgroundColor: "#2B2621", 
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 16,
    alignItems: "center",
    elevation: 5,
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 14,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 99999,
  },
  loadingCard: {
    backgroundColor: '#FDFBF7',
    paddingVertical: 25,
    paddingHorizontal: 30,
    borderRadius: 20,
    alignItems: 'center',
    gap: 12,
    borderWidth: 1.5,
    borderColor: '#2B2621',
    elevation: 20,
  },
  loadingText: {
    color: '#2B2621',
    fontWeight: '700',
    fontSize: 14,
  },
  hideToggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F4EFE6',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E3DCD0',
  },
  hideToggleRowActive: {
    backgroundColor: '#2B2621', 
    borderColor: '#2B2621',
  },
  hideToggleText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#7A6F62',
  },
  hideToggleTextActive: {
    color: '#FFFFFF',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCard: {
    width: '85%',
    backgroundColor: '#FDFBF7',
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#2B2621',
    elevation: 10,
  },
  alertIconWrapper: {
    backgroundColor: '#FCECEE',
    padding: 12,
    borderRadius: 50,
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2B2621',
    marginBottom: 10,
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#7A6F62',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
    paddingHorizontal: 10,
  },
  modalButtonsRow: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  modalCancelBtn: {
    flex: 1,
    backgroundColor: '#F4EFE6',
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E3DCD0',
  },
  modalCancelText: {
    color: '#7A6F62',
    fontWeight: '600',
    fontSize: 14,
  },
  modalDeleteBtn: {
    flex: 1,
    backgroundColor: '#E9787C',
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: 'center',
  },
  modalDeleteText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
});