import { auth, database } from "@/config/firebase";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect, useRouter } from "expo-router";
import { onValue, ref, set } from "firebase/database";
import React, { useCallback, useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  Image,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function Home() {
  const [notes, setNotes] = useState<any[]>([]);
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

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
      
      const userId = auth.currentUser?.uid || "anonymous_user";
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
      });

      return () => unsubscribe();
    }, [])
  );
  const deleteNote = async (id: string) => {
    try {
      const userId = auth.currentUser?.uid || "anonymous_user";
      const noteRef = ref(database, `users/${userId}/notes/${id}`);
      
      await set(noteRef, null);
      
      console.log("NOTE DELETED FROM FIREBASE CONSOLE!");
    } catch (error) {
      console.log("Delete error:", error);
    }
  };

  const confirmDelete = (id: string) => {
    Alert.alert("Delete Note", "Are you sure you want to remove this from the herd?", [
      { text: "Cancel" },
      { text: "Delete", onPress: () => deleteNote(id), style: "destructive" },
    ]);
  };

  const renderItem = ({ item }: any) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() =>
        router.push({
          pathname: "/NoteScreen",
          params: { note: JSON.stringify(item) },
        })
      }
      onLongPress={() => confirmDelete(item.id)}
    >
      {item.image && (
        <TouchableOpacity onPress={() => handleViewImage(item.image)}>
          <Image source={{ uri: item.image }} style={styles.image} />
        </TouchableOpacity>
      )}
  
      <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
      
      <Text numberOfLines={3} style={styles.content}>
        {item.content}
      </Text>

      {item.updatedAt && (
        <Text style={styles.dateText}>
          {new Date(item.updatedAt).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })}
        </Text>
      )}
    </TouchableOpacity>
  );

  const filteredNotes = Array.isArray(notes)
    ? notes.filter((n: any) =>
        typeof n === "object" &&
        (n.title?.toLowerCase().includes(search.toLowerCase()) ||
        n.content?.toLowerCase().includes(search.toLowerCase()))
      )
    : [];
 
  return (
    <View style={styles.container}>
      <View style={styles.headerContainer}>
        <Text style={styles.header}>The Herd's Notes🐄🐄🐄</Text>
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

      <FlatList
        data={filteredNotes}
        numColumns={2}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        columnWrapperStyle={{ justifyContent: "space-between" }}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No notes found in the pasture. 🌾</Text>
          </View>
        }
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push("/NoteScreen")}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalBackground}>
          <TouchableOpacity style={styles.closeButton} onPress={() => setModalVisible(false)}>
            <Text style={styles.closeButtonText}>✕ Close</Text>
          </TouchableOpacity>

          {selectedImage && (
            <Image 
              source={{ uri: selectedImage }} 
              style={styles.fullImage} 
              resizeMode="contain" 
            />
          )}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    paddingTop: 20,
    paddingHorizontal: 20, 
    backgroundColor: "#FDFBF7",
  },
  headerContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  header: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#2B2621", 
    flex: 1,
  },
  logoutButton: {
    backgroundColor: "#F0EAE1",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E3DCD0",
  },
  logoutText: {
    color: "#7A6F62",
    fontWeight: "600",
    fontSize: 13,
  },
  searchContainer: {
    marginBottom: 20,
  },
  search: {
    backgroundColor: "#F4EFE6", 
    borderWidth: 1,
    borderColor: "#E3DCD0",
    padding: 12,
    paddingHorizontal: 16,
    borderRadius: 25, 
    color: "#2B2621",
    fontSize: 15,
  },
  listContainer: {
    paddingBottom: 100, 
  },
  card: {
    backgroundColor: "#FFFFFF", 
    width: "48%",
    padding: 15,
    borderRadius: 20, 
    marginBottom: 15,
    borderWidth: 1,
    borderColor: "#EBE5DA",
    elevation: 2,
    shadowColor: "#7A6F62",
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  image: {
    width: "100%",
    height: 120,
    borderRadius: 12,
    marginBottom: 10,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#2B2621",
    marginBottom: 4,
  },
  content: {
    color: "#7A6F62", 
    fontSize: 13,
    lineHeight: 18,
  },
  fab: {
    position: "absolute",
    bottom: 30,
    right: 30,
    backgroundColor: "#2B2621", 
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    elevation: 5,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 4 },
  },
  fabText: {
    fontSize: 28,
    color: "#FFB5C5",
    fontWeight: "300",
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 50,
  },
  emptyText: {
    color: "#A09080",
    fontSize: 15,
    fontStyle: "italic",
  },
  modalBackground: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.9)', 
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButton: {
    position: 'absolute',
    top: 50,
    right: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 20,
    zIndex: 10, 
  },
  closeButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  fullImage: {
    width: '95%',
    height: '80%',
  },
  dateText: {
    fontSize: 11,
    color: '#A09080', 
    marginTop: 8,
    alignSelf: 'flex-end', 
  },
});