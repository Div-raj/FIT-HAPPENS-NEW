import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { getFirestore, enableIndexedDbPersistence } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyD8VGFuZ47ZeVPKhr6PShVWOwA0Dy9pk3g",
  authDomain: "fit-happens-app-a6f1a.firebaseapp.com",
  projectId: "fit-happens-app-a6f1a",
  storageBucket: "fit-happens-app-a6f1a.firebasestorage.app",
  messagingSenderId: "740418035013",
  appId: "1:740418035013:web:515591dfc39a095695f22c"
};

// Initialize Firebase using the v9 modular syntax.
// This check prevents re-initializing the app during hot-reloading.
const app = initializeApp(firebaseConfig);

const auth = getAuth(app);
auth.languageCode = 'en';
const provider = new GoogleAuthProvider();
const db = getFirestore(app);

try {
  enableIndexedDbPersistence(db);
} catch (err: any) {
  if (err.code == 'failed-precondition') {
    console.warn('Firestore persistence failed: Multiple tabs open.');
  } else if (err.code == 'unimplemented') {
    console.warn('Firestore persistence failed: Browser does not support IndexedDB.');
  }
}

export { app, auth, db };