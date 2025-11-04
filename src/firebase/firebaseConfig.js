import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
} from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCU1VW6R0hr97HB28IX0gLBtc7SA5YpE90",
  authDomain: "tic-tac-toe-react-bfbc7.firebaseapp.com",
  projectId: "tic-tac-toe-react-bfbc7",
  storageBucket: "tic-tac-toe-react-bfbc7.firebasestorage.app",
  messagingSenderId: "745080625767",
  appId: "1:745080625767:web:1e74f8753b8cfff90f52c2",
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);
export const provider = new GoogleAuthProvider();

export async function loginWithGoogle() {
  try {
    const result = await signInWithPopup(auth, provider);
    return result.user;
  } catch (e) {
    console.error("Login failed:", e);
    return null;
  }
}

export async function logout() {
  await signOut(auth);
}