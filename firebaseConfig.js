import AsyncStorage from "@react-native-async-storage/async-storage";
import { initializeApp } from "firebase/app";
import {
  getReactNativePersistence,
  initializeAuth
} from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBptiiw-YLEI_WEXYiPsNWX_rtKlT3LefM",
  authDomain: "cman-75197.firebaseapp.com",
  projectId: "cman-75197",
  storageBucket: "cman-75197.firebasestorage.app",
  messagingSenderId: "660097695461",
  appId: "1:660097695461:web:0bf246491d63d0a1351e0c",
  measurementId: "G-ZWZ3PWCNEX"
};


const app = initializeApp(firebaseConfig);

export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage)
});
