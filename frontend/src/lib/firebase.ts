import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDhBw-EK1ZZs7xgYaDFhLkZ0fNRnvIsoIg",
  authDomain: "stock-price-prediction-73928.firebaseapp.com",
  projectId: "stock-price-prediction-73928",
  storageBucket: "stock-price-prediction-73928.firebasestorage.app",
  messagingSenderId: "733720006004",
  appId: "1:733720006004:web:646179630696301e99b021",
  measurementId: "G-3ZQ324VEND"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
