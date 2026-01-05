// firebase.js
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCWPTMEuo4ZKt08BTo4yHhozhRBZoOLKqY",
  authDomain: "todolist-a1e64.firebaseapp.com",
  projectId: "todolist-a1e64",
  storageBucket: "todolist-a1e64.firebasestorage.app",
  messagingSenderId: "926478960664",
  appId: "1:926478960664:web:137c84a91d93fd33acdb6d"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
