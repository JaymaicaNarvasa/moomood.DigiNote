import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import React from 'react';
import { StyleSheet, View } from 'react-native';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false, 
        tabBarActiveTintColor: '#e9787c', 
        tabBarInactiveTintColor: '#2B2A27', 
        tabBarStyle: {
          backgroundColor: '#FFFFFF', 
          borderTopWidth: 1,
          borderTopColor: '#EBE5DA', 
          height: 65,
          paddingBottom: 5, 
          paddingTop: 5,  
          elevation: 8, 
          shadowColor: '#7A6F62',
          shadowOpacity: 0.1,
          shadowRadius: 10,
        },
      }}> 

      <Tabs.Screen
        name="index"
        options={{
          tabBarIcon: ({ color, focused }) => (
            <View style={[styles.iconContainer, focused && styles.activeContainer]}>
              <Ionicons size={24} name={focused ? "home" : "home-outline"} color={color} />
            </View>
          ),
        }}
      />

      <Tabs.Screen
        name="NoteScreen"
        options={{
          tabBarIcon: ({ color, focused }) => (
            <View style={[styles.iconContainer, focused && styles.activeContainer]}>
              <Ionicons size={24} name={focused ? "document-text" : "document-text-outline"} color={color} />
            </View>
          ),
        }}
      />

      <Tabs.Screen
        name="DrawScreen"
        options={{
          tabBarIcon: ({ color, focused }) => (
            <View style={[styles.iconContainer, focused && styles.activeContainer]}>
              <Ionicons size={24} name={focused ? "pencil" : "pencil-outline"} color={color} />
            </View>
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  iconContainer: {
    padding: 8,
    borderRadius: 20, 
    alignItems: 'center',
    justifyContent: 'center',
    width: 45,        
    height: 45,       
  },
  activeContainer: {
    backgroundColor: '#F4EFE6', 
  },
});