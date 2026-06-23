import AsyncStorage from "@react-native-async-storage/async-storage";
import { getApp, getApps, initializeApp } from "firebase/app";
import { Auth, getAuth, initializeAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "",
  authDomain: "",
  databaseURL: "", 
  projectId: "",
  storageBucket: "",
  messagingSenderId: "",
  appId: ""
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

let auth: Auth; 

try {
  auth = getAuth(app);
} catch {
  const authModule = require("firebase/auth");
  
  auth = initializeAuth(app, {
    persistence: authModule.getReactNativePersistence(AsyncStorage),
  });
}

const db = getFirestore(app);
const database = getDatabase(app);

export { auth, database, db };

