import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useRef, useState } from "react";
import { ActivityIndicator, ImageBackground, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import SignatureScreen, { SignatureViewRef } from "react-native-signature-canvas";

export default function DrawScreen() {
  const canvasRef = useRef<SignatureViewRef>(null);
  const router = useRouter();
  const { image } = useLocalSearchParams();
  
  const [activeTool, setActiveTool] = useState<string>("black"); 
  
  // 🌟 Mga Modal States
  const [isClearModalVisible, setIsClearModalVisible] = useState(false);
  const [isEmptyModalVisible, setIsEmptyModalVisible] = useState(false); 
  const [isDrawingLoading, setIsDrawingLoading] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (canvasRef.current) {
        if (activeTool === "eraser") {
          canvasRef.current.changePenColor("#FDFBF7"); 
          canvasRef.current.changePenSize(20, 20); 
        } else {
          canvasRef.current.changePenColor("#2B2A27"); 
          canvasRef.current.changePenSize(3, 6); 
        }
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [activeTool]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const changeToPen = () => setActiveTool("black");
  const changeToEraser = () => setActiveTool("eraser");

  const triggerClearCanvas = () => {
    setIsClearModalVisible(true);
  };

  const handleConfirmClear = () => {
    if (canvasRef.current) {
      canvasRef.current.clearSignature();
    }
    setIsClearModalVisible(false);
  };

  const handleOK = (signature: string) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    router.navigate({
      pathname: "/NoteScreen",
      params: { drawing: signature },
    });
    
    setTimeout(() => setIsDrawingLoading(false), 500);
  };

  // 🌀 Gihimong Custom Modal trigger ang handleEmpty
  const handleEmpty = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setIsDrawingLoading(false);
    setIsEmptyModalVisible(true); // Pakita ang custom alert asset modal
  };

  // Gikan sa NodeJS.Timeout, usba ngadto sa number
  const timeoutRef = useRef<number | null>(null);
  const triggerSave = () => {
    setIsDrawingLoading(true);
    
    if (canvasRef.current) {
      canvasRef.current.readSignature(); 
  
      timeoutRef.current = window.setTimeout(() => {
        if (isDrawingLoading) {
          setIsDrawingLoading(false);
        }
      }, 2000); 
    } else {
      setIsDrawingLoading(false);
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
    <ImageBackground 
        source={require('../../assets/cow-bg.jpeg')} 
        style={styles.backgroundImage}
        resizeMode="cover"
    >
    <StatusBar style="dark" translucent={true} backgroundColor="transparent" />
    <SafeAreaView style={styles.container}>
      
      {/* Top Menu Section */}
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

            <TouchableOpacity style={styles.iconToolBtn} onPress={triggerClearCanvas}>
              <Ionicons name="refresh-outline" size={18} color="#E9787C" />
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.aestheticSaveBtn} onPress={triggerSave}>
            <Text style={styles.saveText}>Keep Drawing</Text>
            <Ionicons name="arrow-forward-circle" size={16} color="#FFF" />
          </TouchableOpacity>

        </ScrollView>
      </View>

      {/* Canvas Wrapper */}
      <View style={styles.canvasContainer}>
        <SignatureScreen
          ref={canvasRef}
          onOK={handleOK}
          onEmpty={handleEmpty} 
          webStyle={cleanWhiteboardStyle}
          autoClear={false}
          imageType="image/png"
          descriptionText=""
          bgWidth={400}  
          bgHeight={680} 
        />
      </View>

      {/* MODAL 1: CUSTOM DESIGNED MODAL PARTE SA PAG-CLEAR SA CANVAS */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={isClearModalVisible}
        onRequestClose={() => setIsClearModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.alertIconWrapper}>
              <Ionicons name="refresh-circle-outline" size={32} color="#E9787C" />
            </View>
            <Text style={styles.modalTitle}>Clear Canvas?</Text>
            <Text style={styles.modalSubtitle}>Sigurado ka ba nga gusto nimo papason ang tanang agi ug sugdan og usab ang pag-drawing?</Text>
            
            <View style={styles.modalButtonsRow}>
              <TouchableOpacity 
                style={styles.modalCancelBtn} 
                onPress={() => setIsClearModalVisible(false)}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.modalConfirmBtn} 
                onPress={handleConfirmClear}
              >
                <Text style={styles.modalConfirmText}>Clear All</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* 🌀 MODAL 2: NEW CUSTOM ALERT PARTE KUNG BLANGKO ANG CANVAS */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={isEmptyModalVisible}
        onRequestClose={() => setIsEmptyModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.warningIconWrapper}>
              <Ionicons name="alert-circle-outline" size={32} color="#7A6F62" />
            </View>
            <Text style={styles.modalTitle}>Walay Drawing</Text>
            <Text style={styles.modalSubtitle}>Palihug pag-sketch o drawing una sa dili pa nimo i-save aron mapasa nato sa imong notes! ✍️🤠</Text>
            
            <View style={styles.modalButtonsRow}>
              <TouchableOpacity 
                style={styles.modalOkBtn} 
                onPress={() => setIsEmptyModalVisible(false)}
              >
                <Text style={styles.modalOkText}>Sige, Drawing Ko</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* THE LOADING SPINNER OVERLAY FOR DRAWING GENERATION */}
      {isDrawingLoading && (
        <View style={styles.loadingOverlay}>
          <View style={styles.loadingCard}>
            <ActivityIndicator size="large" color="#2B2621" />
            <Text style={styles.loadingText}>Processing sketch art... 🎨🐄</Text>
          </View>
        </View>
      )}

    </SafeAreaView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
  },
  backgroundImage: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  canvasContainer: { 
    flex: 1, 
    marginHorizontal: 18, 
    marginBottom: 20, 
    borderRadius: 24, 
    overflow: "hidden", 
    elevation: 4, 
    shadowColor: "#7A6F62", 
    shadowOpacity: 0.12, 
    shadowRadius: 12, 
    shadowOffset: { width: 0, height: 4 } 
  },
  controlsMenu: { 
    backgroundColor: "#FDFBF7", 
    borderTopLeftRadius: 30, 
    borderTopRightRadius: 30, 
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
    marginTop: 15,
    paddingVertical: 6, 
    marginLeft: 20,
    marginRight: 20,
    marginBottom: 10,
    elevation: 15, 
    shadowColor: "#7A6F62", 
    shadowOpacity: 0.15, 
    shadowRadius: 10, 
    borderWidth: 1, 
    borderColor: "#F4EFE6" 
  },
  scrollControls: { 
    paddingHorizontal: 22, 
    flexDirection: "row",
    gap: 14, 
    alignItems: "center" 
  },
  pillContainer: { 
    flexDirection: "row", 
    backgroundColor: "#FFF", 
    padding: 4, 
    marginLeft: -8,
    borderRadius: 20, 
    borderWidth: .5, 
    borderColor: "black", 
    alignItems: "center", 
    gap: 2 
  },
  iconToolBtn: { 
    padding: 8, 
    borderRadius: 16, 
    width: 36, 
    height: 36, 
    justifyContent: "center", 
    alignItems: "center" 
  },
  activePillElement: { 
    backgroundColor: "#7A6F62" 
  },
  aestheticSaveBtn: { 
    flexDirection: "row", 
    alignItems: "center", 
    gap: 6, 
    backgroundColor: "#2B2A27",
    paddingHorizontal: 20, 
    paddingVertical: 10, 
    borderRadius: 22, 
    elevation: 2 
  },
  saveText: { 
    color: "#FFF", 
    fontSize: 12, 
    fontWeight: "700", 
    letterSpacing: 0.3,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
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
    elevation: 20,
  },
  alertIconWrapper: {
    backgroundColor: '#FCECEE',
    padding: 10,
    borderRadius: 50,
    marginBottom: 14,
  },
  // 🌀 Bag-ong wrapper para sa styling sa warning icon
  warningIconWrapper: {
    backgroundColor: '#F4EFE6',
    padding: 10,
    borderRadius: 50,
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2B2621',
    marginBottom: 8,
  },
  modalSubtitle: {
    fontSize: 13,
    color: '#7A6F62',
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 20,
    paddingHorizontal: 6,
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
  modalConfirmBtn: {
    flex: 1,
    backgroundColor: '#E9787C',
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: 'center',
  },
  modalConfirmText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  // 🌀 Bag-ong single button look para sa Empty Canvas Alert
  modalOkBtn: {
    flex: 1,
    backgroundColor: '#2B2A27',
    paddingVertical: 13,
    borderRadius: 14,
    alignItems: 'center',
  },
  modalOkText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  loadingOverlay: { 
    position: 'absolute', 
    top: 0, 
    bottom: 0, 
    left: 0, 
    right: 0, 
    backgroundColor: 'rgba(0,0,0,0.4)', 
    justifyContent: 'center', 
    alignItems: 'center', 
    zIndex: 999999 
  },
  loadingCard: { 
    backgroundColor: '#FDFBF7', 
    paddingVertical: 25, 
    paddingHorizontal: 30, 
    borderRadius: 20, 
    alignItems: 'center', 
    gap: 15, 
    borderWidth: 1.5, 
    borderColor: '#2B2621', 
    elevation: 25 
  },
  loadingText: { 
    color: '#2B2621', 
    fontWeight: 'bold', 
    fontSize: 14 
  }
});