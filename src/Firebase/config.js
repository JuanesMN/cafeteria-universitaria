import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCxvs18GEz7vFPJtx_brlLaPbeFKlJWQ2s",
  authDomain: "formularios-6926c.firebaseapp.com",
  projectId: "formularios-6926c",
  storageBucket: "formularios-6926c.firebasestorage.app",
  messagingSenderId: "192721163700",
  appId: "1:192721163700:web:6490ece1cc9528110c8ee1",
  measurementId: "G-D7ZDGL4SM2",
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);