import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import React from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';

const { width } = Dimensions.get('window');

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false, 
        tabBarActiveTintColor: '#FFD3DC',   // Pink ang color sa icon kung gi-click (Active)
        tabBarInactiveTintColor: '#FFFFFF', // White ang color sa icon kung wala gi-click (Inactive)
        
        // KANI: Gi-transparent ang tibuok bar aron mag-bulag jud ang tulo ka mga buttons!
        tabBarStyle: {
          position: 'absolute',
          left: 0,
          right: 0,
          height: 70,
          backgroundColor: 'transparent', // Gi-transparent aron makita ang cow background sa tunga
          borderTopWidth: 0,
          elevation: 0,               // Tangtangon ang anino sa tibuok bar
          flexDirection: 'row',
          justifyContent: 'center',
        },
        // Gi-sentro nato ang mga tabs para hapsay ang spaces
        tabBarItemStyle: {
          justifyContent: 'center',
          alignItems: 'center',
        }
      }}> 

      {/* 1. HOME BUTTON */}
      <Tabs.Screen
        name="index"
        options={{
          tabBarIcon: ({ color, focused }) => (
            <View style={[styles.iconButton, focused && styles.activeIconButton]}>
              <Ionicons size={20} name={focused ? "home" : "home-outline"} color={color} />
            </View>
          ),
        }}
      />

      {/* 2. NOTES BUTTON */}
      <Tabs.Screen
        name="NoteScreen"
        options={{
          tabBarIcon: ({ color, focused }) => (
            <View style={[styles.iconButton, focused && styles.activeIconButton]}>
              <Ionicons size={20} name={focused ? "document-text" : "document-text-outline"} color={color} />
            </View>
          ),
        }}
      />

      {/* 3. DRAW/PROFILE BUTTON */}
      <Tabs.Screen
        name="DrawScreen"
        options={{
          tabBarIcon: ({ color, focused }) => (
            <View style={[styles.iconButton, focused && styles.activeIconButton]}>
              <Ionicons size={20} name={focused ? "pencil" : "pencil-outline"} color={color} />
            </View>
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  
  iconButton: {
    backgroundColor: '#2B2621', // Dark grey/black background para sa square parehas sa picture
    width: 50,                  // Gidakoan nato para nindot tan-awon
    height: 50,                 // Gidakoan nato para square jud siya
    borderRadius: 20,           // Rounded corners matod sa image_240968.png
    alignItems: 'center',
    justifyContent: 'center',
    // Anino para sa matag button aron molutaw jud sila
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 3 },
  },
  
  // Kung unsa ang mahitabo kung mao kini ang gi-click nga tab
  activeIconButton: {
    backgroundColor: '#000000', // Modom lalo ang black border base screen overlay
    borderWidth: 1.5,
    borderColor: '#FFD3DC',     // Naay cute pink glowing border line!
  },
});