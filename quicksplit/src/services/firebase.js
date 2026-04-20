import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// 🔥 Your Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyBQ6-_Yw8yfWvGZmp0vZgR_M9gvfj26k7g",
  authDomain: "quicksplit-67700.firebaseapp.com",
  projectId: "quicksplit-67700",
  storageBucket: "quicksplit-67700.firebasestorage.app",
  messagingSenderId: "815397667642",
  appId: "1:815397667642:web:d8347f01b2d55316c58603"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// 🔐 Auth
export const auth = getAuth(app);

// 🗄️ Firestore
export const db = getFirestore(app);