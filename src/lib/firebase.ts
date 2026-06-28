import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import config from "../../firebase-applet-config.json";

// Initialize Firebase App
const app = getApps().length === 0 ? initializeApp(config) : getApp();

export const auth = getAuth(app);
export const dbFirestore = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();

// Google Sign-In helper function
export const signInWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    // Return credential and user
    return result.user;
  } catch (error) {
    console.error("Firebase Auth sign-in error:", error);
    throw error;
  }
};

// Sign-Out helper function
export const logOut = async () => {
  try {
    await signOut(auth);
  } catch (error) {
    console.error("Firebase Auth sign-out error:", error);
    throw error;
  }
};

export default app;
