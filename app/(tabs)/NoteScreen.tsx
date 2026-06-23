import * as ImagePicker from "expo-image-picker";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";

import { auth, database } from "@/config/firebase";
import { push, ref, set } from "firebase/database";
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";

export default function NoteScreen() {
  const { drawing, note } = useLocalSearchParams();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);

  let existingNote = null;
  try {
    existingNote = typeof note === "string" ? JSON.parse(note) : null;
  } catch (e) {
    console.log("JSON PARSE ERROR:", e);
  }

  const clearFields = () => {
    Alert.alert(
      "Erase Everything?", 
      "Are you really sure to delete the contents?", 
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Erase All", 
          style: "destructive", 
          onPress: () => {
            setTitle("");   
            setContent(""); 
            setImage(null);  
          } 
        }
      ]
    );
  };

  const API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY;

  const saveNote = async () => {
    if (!title && !content) {
      Alert.alert("Empty Note", "Palihug pagbutang og title o content.");
      return;
    }

    try {
      const userId = auth.currentUser?.uid || "anonymous_user";

      if (existingNote) {
        const noteRef = ref(database, `users/${userId}/notes/${existingNote.id}`);
        await set(noteRef, {
          id: existingNote.id,
          title,
          content,
          image, 
          updatedAt: Date.now(),
        });
        console.log("NOTE UPDATED IN FIREBASE!");
      } else {
        const notesListRef = ref(database, `users/${userId}/notes`);
        const newNoteRef = push(notesListRef);
        
        await set(newNoteRef, {
          id: newNoteRef.key,
          title,
          content,
          image,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        });
        console.log("NEW NOTE SAVED TO FIREBASE!");
      }

      router.back();
    } catch (error) {
      console.error("FIREBASE SAVE ERROR:", error);
      Alert.alert("Save Failed", "Wala na-save sa database. I-check imong internet connection.");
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
    } else {
      setTitle("");
      setContent("");
      setImage(null);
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
    <ScrollView style={styles.outerContainer} contentContainerStyle={styles.container}>
     
      <View style={styles.headerContainer}>
        <Text style={styles.header}>{existingNote ? "Edit Note" : "New Thought"}</Text>
        <TouchableOpacity style={styles.imageBtn} onPress={pickImage}>
          <Text style={styles.imageBtnText}>📸Add</Text>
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

      <TextInput
        placeholder="Title your thought..."
        placeholderTextColor="#a09080"
        value={title}
        onChangeText={setTitle}
        style={styles.titleInput}
      />

      <TextInput
        placeholder="Start writing here..."
        placeholderTextColor="#a09080"
        value={content}
        onChangeText={setContent}
        multiline
        style={styles.contentInput}
      />

      {image && (
        <View style={styles.imageWrapper}>
          <Image source={{ uri: image }} style={styles.image} />
          <TouchableOpacity style={styles.removeImageBtn} onPress={() => setImage(null)}>
            <Text style={styles.removeImageText}>✕</Text>
          </TouchableOpacity>
        </View>
      )}

      {isAiLoading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#2B2621" />
          <Text style={styles.loadingText}>AI is thinking, please wait </Text>
        </View>
      )}

      <TouchableOpacity onPress={clearFields} style={styles.clearButton}>
        <Text style={{ color: 'red', fontWeight: "bold" }}>Erase All</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.saveButton} onPress={saveNote}>
        <Text style={styles.buttonText}>Keep in the Pasture</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  outerContainer: {
    flex: 1,
    backgroundColor: "#FDFBF7", 
  },
  container: {
    paddingTop: 20,
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  headerContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  header: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#2B2621",
  },
  imageBtn: {
    backgroundColor: "#F4EFE6",
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E3DCD0",
  },
  imageBtnText: {
    color: "#7A6F62",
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
    backgroundColor: "#EBE5DA", 
    paddingVertical: 10,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#DFD7C8",
  },
  aiText: {
    color: "#5C5249",
    fontSize: 13,
    fontWeight: "600",
  },
  titleInput: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#EBE5DA",
    padding: 14,
    borderRadius: 15,
    marginBottom: 15,
    fontSize: 18,
    fontWeight: "bold",
    color: "#2B2621",
    elevation: 1,
    shadowColor: "#7A6F62",
    shadowOpacity: 0.04,
    shadowRadius: 3,
  },
  contentInput: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#EBE5DA",
    padding: 15,
    borderRadius: 20,
    height: 300,
    textAlignVertical: "top",
    fontSize: 15,
    color: "#2B2621",
    lineHeight: 22,
    elevation: 1,
    shadowColor: "#7A6F62",
    shadowOpacity: 0.04,
    shadowRadius: 3,
  },
  imageWrapper: {
    position: "relative",
    marginVertical: 20,
  },
  image: {
    width: "100%",
    height: 220,
    borderRadius: 20,
  },
  removeImageBtn: {
    position: "absolute",
    top: 10,
    right: 10,
    backgroundColor: "rgba(43, 38, 33, 0.7)",
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  removeImageText: {
    color: "#FFF",
    fontWeight: "bold",
    fontSize: 14,
  },
  saveButton: {
    backgroundColor: "#2B2621", 
    padding: 16,
    borderRadius: 25,
    marginTop: 15,
    alignItems: "center",
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 3 },
  },
  buttonText: {
    color: "#FFF",
    fontWeight: "bold",
    fontSize: 16,
  },
  clearButton: {
    marginTop: 15,
    backgroundColor: "#EBE5DA", 
    paddingVertical: 6,
    padding: 10,
    borderRadius: 15,
    alignItems: "baseline",
    alignSelf: "baseline",
    borderWidth: 1,
    borderColor: "#DFD7C8",
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 3 },
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(252, 211, 246, 0.7)', // transparent shade
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999, // tabun
  },
  loadingText: {
    marginTop: 10,
    color: '#2B2621',
    fontWeight: '600',
    fontSize: 14,
  },
});