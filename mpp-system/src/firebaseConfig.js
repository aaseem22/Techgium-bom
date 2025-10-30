// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDuggLb4rlac7-dPwmmHo83Z_TlYv2CsRE",
  authDomain: "techgium-4f832.firebaseapp.com",
  projectId: "techgium-4f832",
  storageBucket: "techgium-4f832.firebasestorage.app",
  messagingSenderId: "1065250886879",
  appId: "1:1065250886879:web:fd997c03b9e79e75b6856a",
  measurementId: "G-ZHZLP535MN"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
export const auth = getAuth(app);
export const db = getFirestore(app);