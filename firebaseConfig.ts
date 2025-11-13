
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyCKkbpLPx4u2NpjEuaa2AFcPlDMTNT6hdI",
  authDomain: "distributors-system-94ead.firebaseapp.com",
  projectId: "distributors-system-94ead",
  storageBucket: "distributors-system-94ead.firebasestorage.app",
  messagingSenderId: "709617999744",
  appId: "1:709617999744:web:81a967c6a3606bbfb6eb65",
  measurementId: "G-4C6XVEQ7ZL"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

export { db, auth };
