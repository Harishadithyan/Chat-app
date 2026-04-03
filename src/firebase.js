// firebase.js — Replace with YOUR Firebase project config
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// ⚠️  REPLACE THIS with your own Firebase project credentials
const firebaseConfig = {
  apiKey: "AIzaSyByxWeil7A6UoX4Xya1dWY2YB4Ni1rOdfs",
  authDomain: "chat-app-ee79c.firebaseapp.com",
  projectId: "chat-app-ee79c",
  storageBucket: "chat-app-ee79c.firebasestorage.app",
  messagingSenderId: "213571518483",
  appId: "1:213571518483:web:df48266729906b0b55ffe6",
  measurementId: "G-SHENSL8KEX"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;
