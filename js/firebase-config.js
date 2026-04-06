// firebase-config.js
const firebaseConfig = {
  apiKey: "AIzaSyD4_XVfhkYDkmjU23daKEMgAKbDamy_2S8",
  authDomain: "student-roadmap-5d73e.firebaseapp.com",
  projectId: "student-roadmap-5d73e",
  storageBucket: "student-roadmap-5d73e.firebasestorage.app",
  messagingSenderId: "745311121410",
  appId: "1:745311121410:web:9cc72649f2290158ccb71b",
  measurementId: "G-BXK14SDJX9"
};

// Initialize Firebase using the compat SDK
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
window.firebaseDb = db;

// Expose Auth instance globally
if (typeof firebase.auth !== 'undefined') {
  window.firebaseAuth = firebase.auth();
}
