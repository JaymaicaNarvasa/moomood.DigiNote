import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useRef, useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import SignatureScreen, { SignatureViewRef } from "react-native-signature-canvas";

export default function DrawScreen() {
  const canvasRef = useRef<SignatureViewRef>(null);
  const router = useRouter();
  const { image } = useLocalSearchParams();
  
  const [activeTool, setActiveTool] = useState<string>("black"); 

  useEffect(() => {
    const timer = setTimeout(() => {
      if (canvasRef.current) {
        if (activeTool === "eraser") {
          canvasRef.current.changePenColor("#FDFBF7"); 
          canvasRef.current.changePenSize(30, 40); 
        } else {
          canvasRef.current.changePenColor("#2B2A27"); 
          canvasRef.current.changePenSize(2, 5);
        }
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [activeTool]);

  const changeToPen = () => setActiveTool("black");
  const changeToEraser = () => setActiveTool("eraser");

  const handleClearCanvas = () => {
    if (canvasRef.current) {
      canvasRef.current.clearSignature();
    }
  };

  const handleOK = (signature: string) => {
    router.push({
      pathname: "/NoteScreen",
      params: { drawing: signature },
    });
  };

  const triggerSave = () => {
    if (canvasRef.current) {
      canvasRef.current.readSignature();
    }
  };

  const cleanWhiteboardStyle = `
    body, html { 
      background-color: #FDFBF7 !important; 
      margin: 0; 
      padding: 0; 
    }
    .m-signature-pad { 
      box-shadow: none !important; 
      border: none !important; 
      background-color: transparent !important;
    }
    .m-signature-pad--body { 
      border: none !important; 
      background-color: transparent !important;
      background-image: url(${image || ""}); 
      background-size: cover; 
      background-position: center; 
    }
    .m-signature-pad--body canvas {
      background-color: transparent !important;
    }
    .m-signature-pad--footer { display: none !important; margin: 0px; }
  `;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />

      {/* CONTROL MENU ON TOP */}
      <View style={styles.controlsMenu}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollControls}>
          
          <View style={styles.pillContainer}>
            <TouchableOpacity 
              style={[styles.iconToolBtn, activeTool === "black" && styles.activePillElement]} 
              onPress={changeToPen}
            >
              <Ionicons name="pencil" size={18} color={activeTool === "black" ? "#FFF" : "#7A6F62"} />
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.iconToolBtn, activeTool === "eraser" && styles.activePillElement]} 
              onPress={changeToEraser}
            >
              <Ionicons name="trash-bin-outline" size={18} color={activeTool === "eraser" ? "#FFF" : "#7A6F62"} />
            </TouchableOpacity>

            <TouchableOpacity style={styles.iconToolBtn} onPress={handleClearCanvas}>
              <Ionicons name="refresh-outline" size={18} color="#E9787C" />
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.aestheticSaveBtn} onPress={triggerSave}>
            <Text style={styles.saveText}>Keep Drawing 🐄</Text>
            <Ionicons name="arrow-forward-circle" size={16} color="#FFF" />
          </TouchableOpacity>

        </ScrollView>
      </View>

      <View style={styles.canvasContainer}>
        <SignatureScreen
          ref={canvasRef}
          onOK={handleOK}
          webStyle={cleanWhiteboardStyle}
          autoClear={false}
          imageType="image/png"
          descriptionText=""
          bgWidth={400}  
          bgHeight={680} 
        />
      </View>
      
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FDFBF7" },
  canvasContainer: { flex: 1, marginHorizontal: 18, marginBottom: 20, borderRadius: 24, overflow: "hidden", elevation: 4, shadowColor: "#7A6F62", shadowOpacity: 0.12, shadowRadius: 12, shadowOffset: { width: 0, height: 4 } },
  controlsMenu: { backgroundColor: "#FDFBF7", borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingVertical: 8, elevation: 15, shadowColor: "#7A6F62", shadowOpacity: 0.15, shadowRadius: 10, borderWidth: 1, borderColor: "#F4EFE6" },
  scrollControls: { paddingHorizontal: 22, flexDirection: "row", gap: 14, alignItems: "center" },
  pillContainer: { flexDirection: "row", backgroundColor: "#FFF", padding: 4, borderRadius: 20, borderWidth: 1, borderColor: "#EBE5DA", alignItems: "center", gap: 2 },
  iconToolBtn: { padding: 8, borderRadius: 16, width: 36, height: 36, justifyContent: "center", alignItems: "center" },
  activePillElement: { backgroundColor: "#7A6F62" },
  aestheticSaveBtn: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: "#2B2A27", paddingHorizontal: 16, paddingVertical: 10, borderRadius: 22, elevation: 2 },
  saveText: { color: "#FFF", fontSize: 12, fontWeight: "700", letterSpacing: 0.3 }
});