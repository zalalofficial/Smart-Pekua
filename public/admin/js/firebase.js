// Smart Pekua Admin Firebase Config

import { initializeApp } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-app.js";

import { 
  getAuth 
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";

import { 
  getFirestore 
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";


const firebaseConfig = {

  apiKey: "AIzaSyCmt2XwFwU0ZQf55XFViIUCZVCjdY1yxcQ",

  authDomain: "smart-pekua-abb44.firebaseapp.com",

  projectId: "smart-pekua-abb44",

  storageBucket: "smart-pekua-abb44.firebasestorage.app",

  messagingSenderId: "605347445387",

  appId: "1:605347445387:web:016b6e99b6de8daa8e728e"

};


// Initialize Firebase

const app = initializeApp(firebaseConfig);


// Firebase Services

const auth = getAuth(app);

const db = getFirestore(app);


// Export

export { auth, db };