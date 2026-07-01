import { auth, database } from "@/config/firebase";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { onValue, ref, set, update } from "firebase/database";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  ImageBackground,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";

export default function Home() {
  const [notes, setNotes] = useState<any[]>([]);
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  // 🌀 STATE PARA SA LOADING OVERLAY
  const [isLoading, setIsLoading] = useState(true);

  // 🔒 MGA REGULAR STATUS STATES
  const [activeCategory, setActiveCategory] = useState("All");
  const [savedPin, setSavedPin] = useState<string | null>(null);
  const [pinModalVisible, setPinModalVisible] = useState(false);
  const [enteredPin, setEnteredPin] = useState("");
  const [isSettingPin, setIsSettingPin] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(false);

  // 🎨 CUSTOM LONG PRESS ALERT CHOICES STATES
  const [actionModalVisible, setActionModalVisible] = useState(false);
  const [selectedNoteForAction, setSelectedNoteForAction] = useState<any | null>(null);

  // 🚨 ERROR ALERT STATES PARA DILI NA MOGAMIT OG DEFAULT ALERT
  const [customAlertVisible, setCustomAlertVisible] = useState(false);
  const [alertTitle, setAlertTitle] = useState("");
  const [alertMessage, setAlertMessage] = useState("");

  const userId = auth.currentUser?.uid || "anonymous_user";

  // Pag-basa sa PIN gikan sa Firebase Database
  useEffect(() => {
    if (userId !== "anonymous_user") {
      const pinRef = ref(database, `users/${userId}/secretPin`);
      const unsubscribe = onValue(pinRef, (snapshot) => {
        setSavedPin(snapshot.val());
      });
      return () => unsubscribe();
    }
  }, [userId]);

  const handleViewImage = (imageUri: string) => {
    setSelectedImage(imageUri);
    setModalVisible(true);
  };

  const logout = async () => {
    try {
      await auth.signOut();
      await AsyncStorage.removeItem("isLoggedIn"); 
      router.replace("/login");
    } catch (error) {
      console.log("Logout error:", error);
    }
  };

  useEffect(() => {
    checkLogin();
  }, []);
  
  const checkLogin = async () => {
    const status = await AsyncStorage.getItem("isLoggedIn");
    if (status !== "true" && !auth.currentUser) {
      router.replace("/login");
    }
  };

  useFocusEffect(
    useCallback(() => {
      console.log("HOME REAL-TIME LISTENING");
      setIsLoading(true); // 🌀 Sugdan ang loading inig load/focus sa screen
      const notesRef = ref(database, `users/${userId}/notes`);

      const unsubscribe = onValue(notesRef, (snapshot) => {
        const data = snapshot.val();
        if (data) {
          const notesList = Object.keys(data).map((key) => ({
            id: key,
            ...data[key],
          }));

          notesList.sort((a: any, b: any) => (b.createdAt || 0) - (a.createdAt || 0));
          setNotes(notesList);
        } else {
          setNotes([]); 
        }
        setIsLoading(false); // 🌀 Human nag load ang data gikan Firebase, pawongon ang loading
      }, (error) => {
        console.log("Firebase listener error:", error);
        setIsLoading(false); // Sigurohon nga mapawong gihapon kung naay error
      });

      return () => unsubscribe();
    }, [userId])
  );

  const deleteNote = async (id: string) => {
    try {
      setIsLoading(true); // 🌀 Loading samtang nag-delete
      const noteRef = ref(database, `users/${userId}/notes/${id}`);
      await set(noteRef, null);
      setActionModalVisible(false);
    } catch (error) {
      console.log("Delete error:", error);
      setIsLoading(false);
    }
  };

  const toggleHideNote = async (note: any) => {
    try {
      setIsLoading(true); // 🌀 Loading samtang nagbalhin sa database
      const noteRef = ref(database, `users/${userId}/notes/${note.id}`);
      const newSecretStatus = !note.isSecret;
      
      await update(noteRef, { isSecret: newSecretStatus });
      setActionModalVisible(false);
      
      triggerCustomAlert(
        "Success! 🌾",
        newSecretStatus ? "Note transferred to the Secret Pasture." : "Note returned to General Herd."
      );
    } catch (error) {
      console.log("Hide error:", error);
      setIsLoading(false);
    }
  };

  const triggerCustomAlert = (title: string, message: string) => {
    setAlertTitle(title);
    setAlertMessage(message);
    setCustomAlertVisible(true);
  };

  const handleLongPressCard = (item: any) => {
    setSelectedNoteForAction(item);
    setActionModalVisible(true);
  };

  const handleCategoryPress = (category: string) => {
    if (category === "Secret 🔒") {
      if (!isUnlocked) {
        setEnteredPin("");
        if (!savedPin) {
          setIsSettingPin(true);
        } else {
          setIsSettingPin(false);
        }
        setPinModalVisible(true);
        return;
      }
    }
    setActiveCategory(category);
  };

  const handlePinInput = async (num: string) => {
    if (enteredPin.length < 4) {
      const newPin = enteredPin + num;
      setEnteredPin(newPin);

      if (newPin.length === 4) {
        if (isSettingPin) {
          const pinRef = ref(database, `users/${userId}/secretPin`);
          await set(pinRef, newPin);
          setIsUnlocked(true);
          setPinModalVisible(false);
          setActiveCategory("Secret 🔒");
          triggerCustomAlert("Success! 🎉", "Your Pasture PIN code has been safely created.");
        } else {
          if (newPin === savedPin) {
            setPinModalVisible(false);
            setIsUnlocked(true);
            setActiveCategory("Secret 🔒");
          } else {
            setEnteredPin("");
            triggerCustomAlert("Sipyat! ❌", "Incorrect PIN code. Please try again.");
          }
        }
      }
    }
  };

  const handleResetLock = (cat: string) => {
    if (cat !== "Secret 🔒") {
      setIsUnlocked(false);
    }
    setActiveCategory(cat);
  };

  const renderItem = ({ item }: any) => {
    if (activeCategory === "Secret 🔒" && !item.isSecret) return null;
    if (activeCategory === "All" && item.isSecret) return null;

    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() =>
          router.push({
            pathname: "/NoteScreen",
            params: { note: JSON.stringify(item) },
          })
        }
        onLongPress={() => handleLongPressCard(item)}
      >
        {item.image && (
          <TouchableOpacity onPress={() => handleViewImage(item.image)}>
            <Image source={{ uri: item.image }} style={styles.image} />
          </TouchableOpacity>
        )}
    
        <Text style={styles.cardTitle} numberOfLines={1}>{item.title || "Untitled"}</Text>
        <Text numberOfLines={3} style={styles.content}>{item.content}</Text>

        {item.updatedAt && (
          <Text style={styles.dateText}>
            {new Date(item.updatedAt).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
            <Ionicons 
                  name={item.isSecret ? "shield-checkmark" : "leaf"} 
                  size={16} 
                  color="#A09080" 
                />
          </Text>
        )}
      </TouchableOpacity>
    );
  };

  const filteredNotes = Array.isArray(notes)
    ? notes.filter((n: any) =>
        typeof n === "object" &&
        (n.title?.toLowerCase().includes(search.toLowerCase()) ||
        n.content?.toLowerCase().includes(search.toLowerCase()))
      )
    : [];

  return (
    <ImageBackground 
      source={require('../../assets/cow-bg.jpeg')} 
      style={styles.backgroundImage}
      resizeMode="cover"
    >
      <StatusBar style="dark" translucent={true} backgroundColor="transparent" />

      {/* 🌀 THE LOADING SPINNER OVERLAY */}
      {isLoading && (
        <View style={styles.loadingOverlay}>
          <View style={styles.loadingCard}>
            <ActivityIndicator size="large" color="#2B2621" />
            <Text style={styles.loadingText}>Herding your notes... 🐄🌾</Text>
          </View>
        </View>
      )}

      <View style={styles.container}>
        <View style={styles.headerContainer}>
          <Text style={styles.header}>The Herd's Notes</Text>
          <TouchableOpacity style={styles.logoutButton} onPress={logout}>
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.searchContainer}>
          <TextInput
            placeholder="Search your thoughts..."
            placeholderTextColor="#a09080"
            value={search}
            onChangeText={setSearch}
            style={styles.search}
          />
        </View>

        <View style={styles.categoryWrapper}>
          {["All", "Secret 🔒"].map((cat) => (
            <TouchableOpacity 
              key={cat} 
              style={[styles.categoryPill, activeCategory === cat && styles.activeCategoryPill]}
              onPress={() => cat === "Secret 🔒" ? handleCategoryPress(cat) : handleResetLock(cat)}
            >
              <Text style={[styles.categoryText, activeCategory === cat && styles.activeCategoryText]}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <FlatList
          data={filteredNotes}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContainer}
          ListEmptyComponent={
            !isLoading ? (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>No notes found in this pasture. 🌾</Text>
              </View>
            ) : null
          }
        />
      </View>

      <TouchableOpacity style={styles.fab} onPress={() => router.push("/NoteScreen")}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      {/* 📋 CUSTOM LONG-PRESS ACTION SHEET MODAL */}
      <Modal visible={actionModalVisible} transparent={true} animationType="fade">
        <View style={styles.actionModalBackground}>
          <View style={styles.actionSheetContainer}>
            <Text style={styles.actionSheetTitle} numberOfLines={1}>
              Note Option: "{selectedNoteForAction?.title || "Untitled"}"
            </Text>
            
            <TouchableOpacity style={styles.actionBtn} onPress={() => toggleHideNote(selectedNoteForAction)}>
              <Ionicons name={selectedNoteForAction?.isSecret ? "eye-outline" : "eye-off-outline"} size={20} color="#2B2621" />
              <Text style={styles.actionBtnText}>
                {selectedNoteForAction?.isSecret ? "Move to General Herd" : "Hide Note (Secret Pasture)"}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionBtn} onPress={() => deleteNote(selectedNoteForAction?.id)}>
              <Ionicons name="trash-outline" size={20} color="#FF6B6B" />
              <Text style={[styles.actionBtnText, { color: '#FF6B6B' }]}>Delete Note Permanently</Text>
            </TouchableOpacity>

            <View style={styles.divider} />

            <TouchableOpacity style={styles.cancelBtn} onPress={() => setActionModalVisible(false)}>
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* 🔒 SECRET PIN PAD MODAL WINDOW */}
      <Modal visible={pinModalVisible} transparent={true} animationType="slide">
        <View style={styles.pinModalBackground}>
          <View style={styles.pinContainer}>
            <Text style={styles.pinTitle}>
              {isSettingPin ? "Create Pasture PIN 🆕🔒" : "Enter Pasture PIN 🔒"}
            </Text>
            
            <View style={styles.dotsRow}>
              {[1, 2, 3, 4].map((_, index) => (
                <View 
                  key={index} 
                  style={[styles.dot, enteredPin.length > index ? styles.activeDot : styles.inactiveDot]} 
                />
              ))}
            </View>

            <View style={styles.keypadGrid}>
              {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((num) => (
                <TouchableOpacity key={num} style={styles.keyBtn} onPress={() => handlePinInput(num)}>
                  <Text style={styles.keyText}>{num}</Text>
                </TouchableOpacity>
              ))}
              <TouchableOpacity style={styles.keyBtn} onPress={() => setPinModalVisible(false)}>
                <Text style={{ color: 'red', fontSize: 13, fontWeight: 'bold' }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.keyBtn} onPress={() => handlePinInput("0")}>
                <Text style={styles.keyText}>0</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.keyBtn} onPress={() => setEnteredPin(enteredPin.slice(0, -1))}>
                <Ionicons name="backspace-outline" size={22} color="black" />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* 🚨 CUSTOM DESIGNED ALERT MODAL VIEW */}
      <Modal visible={customAlertVisible} transparent={true} animationType="fade">
        <View style={styles.actionModalBackground}>
          <View style={styles.alertBox}>
            <Text style={styles.alertTitleText}>{alertTitle}</Text>
            <Text style={styles.alertMessageText}>{alertMessage}</Text>
            <TouchableOpacity style={styles.alertOkBtn} onPress={() => setCustomAlertVisible(false)}>
              <Text style={styles.alertOkBtnText}>Arat Na 👍</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Image Preview Overlay Modal */}
      <Modal visible={modalVisible} transparent={true} animationType="fade" onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalBackground}>
          <TouchableOpacity style={styles.closeButton} onPress={() => setModalVisible(false)}>
            <Text style={styles.closeButtonText}>✕ Close</Text>
          </TouchableOpacity>
          {selectedImage && <Image source={{ uri: selectedImage }} style={styles.fullImage} resizeMode="contain" />}
        </View>
      </Modal>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  backgroundImage: { flex: 1, width: "100%", height: "100%" },
  container: { flex: 1, paddingTop: 50, paddingHorizontal: 20, backgroundColor: "transparent" },
  headerContainer: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
  header: { marginTop: 15, fontSize: 26, fontWeight: "bold", color: "#2B2621" },
  logoutButton: { marginTop: 15, backgroundColor: "black", paddingVertical: 6, paddingHorizontal: 12, borderRadius: 20, borderWidth: 1, borderColor: "white", elevation: 10 },
  logoutText: { color: "pink", fontWeight: "600", fontSize: 13 },
  searchContainer: { marginBottom: 20 },
  search: { backgroundColor: "#F4EFE6", borderWidth: 1, borderColor: "#E3DCD0", padding: 12, paddingHorizontal: 16, borderRadius: 25, color: "#2B2621", fontSize: 15, elevation: 5 },
  
  categoryWrapper: { flexDirection: 'row', marginBottom: 20, gap: 10 },
  categoryPill: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 20, backgroundColor: '#F4EFE6', borderWidth: 1, borderColor: '#E3DCD0' },
  activeCategoryPill: { backgroundColor: '#2B2621' },
  categoryText: { color: '#7A6F62', fontSize: 13, fontWeight: '600' },
  activeCategoryText: { color: '#FFFFFF' },
  

  listContainer: { paddingBottom: 140 },
  card: {backgroundColor: "#FFFFFF", width: "100%", padding: 15, borderRadius: 20, marginBottom: 15, borderWidth: 1.2, borderColor: "#E3DCD0", elevation: 5 },
  image: { width: "100%", height: 100, borderRadius: 12, marginBottom: 10 },
  cardTitle: { fontSize: 16, fontWeight: "bold", color: "#2B2621", marginBottom: 4 },
  content: { color: "#7A6F62", fontSize: 13, lineHeight: 18 },
  dateText: { fontSize: 11, color: '#A09080', marginTop: 8, alignSelf: 'flex-end' },
  fab: { position: "absolute", bottom: 110, right: 24, backgroundColor: "black", width: 60, height: 60, borderRadius: 30, alignItems: "center", justifyContent: "center", elevation: 10, zIndex: 99999 },
  fabText: { fontSize: 28, color: "#ffffff", fontWeight: "300" },
  emptyContainer: { alignItems: "center", justifyContent: "center", marginTop: 50 },
  emptyText: { color: "#A09080", fontSize: 15, fontStyle: "italic" },
  modalBackground: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.9)', justifyContent: 'center', alignItems: 'center' },
  closeButton: { position: 'absolute', top: 50, right: 20, backgroundColor: 'rgba(255, 255, 255, 0.09)', paddingVertical: 8, paddingHorizontal: 15, borderRadius: 20, zIndex: 10 },
  closeButtonText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 16 },
  fullImage: { width: '90%', height: '90%' },

  pinModalBackground: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center' },
  pinContainer: { width: '80%', backgroundColor: '#FDFBF7', padding: 24, borderRadius: 24, alignItems: 'center', borderWidth: 1.5, borderColor: '#7A6F62', elevation: 20 },
  pinTitle: { fontSize: 18, fontWeight: 'bold', color: '#2B2621', marginBottom: 16 },
  dotsRow: { flexDirection: 'row', gap: 16, marginBottom: 24 },
  dot: { width: 16, height: 16, borderRadius: 8, borderWidth: 1.5, borderColor: '#7A6F62' },
  activeDot: { backgroundColor: 'black' },
  inactiveDot: { backgroundColor: 'transparent' },
  keypadGrid: { flexDirection: 'row', flexWrap: 'wrap', width: 220, justifyContent: 'center', gap: 12 },
  keyBtn: { width: 60, height: 60, borderRadius: 30, backgroundColor: '#F4EFE6', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#E3DCD0' },
  keyText: { fontSize: 20, fontWeight: 'bold', color: '#2B2621' },

  actionModalBackground: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  actionSheetContainer: { width: '85%', backgroundColor: '#FDFBF7', borderRadius: 24, padding: 20, borderWidth: 1.5, borderColor: '#E3DCD0', elevation: 15 },
  actionSheetTitle: { fontSize: 14, color: '#A09080', fontWeight: '600', marginBottom: 18, textAlign: 'center' },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#F4EFE6', padding: 14, borderRadius: 16, marginBottom: 10, borderWidth: 1, borderColor: '#E3DCD0' },
  actionBtnText: { fontSize: 15, fontWeight: 'bold', color: '#2B2621' },
  divider: { height: 1, backgroundColor: '#E3DCD0', marginVertical: 8 },
  cancelBtn: { padding: 12, alignItems: 'center' },
  cancelBtnText: { fontSize: 15, fontWeight: '700', color: '#7A6F62' },

  alertBox: { width: '75%', backgroundColor: '#FFFFFF', padding: 22, borderRadius: 24, alignItems: 'center', borderWidth: 1.5, borderColor: '#2B2621', elevation: 20 },
  alertTitleText: { fontSize: 18, fontWeight: 'bold', color: '#2B2621', marginBottom: 8 },
  alertMessageText: { fontSize: 14, color: '#7A6F62', textAlign: 'center', marginBottom: 20, lineHeight: 18 },
  alertOkBtn: { backgroundColor: '#2B2621', paddingVertical: 10, paddingHorizontal: 28, borderRadius: 20 },
  alertOkBtnText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 14 },

  // 🌀 NEW: LOADING OVERLAY VIEW STYLES
  loadingOverlay: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center', zIndex: 999999 },
  loadingCard: { backgroundColor: '#FDFBF7', paddingVertical: 25, paddingHorizontal: 30, borderRadius: 20, alignItems: 'center', gap: 15, borderWidth: 1.5, borderColor: '#2B2621', elevation: 25 },
  loadingText: { color: '#2B2621', fontWeight: 'bold', fontSize: 14 }
});