import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

// Import the functions you need from the SDKs you need
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyD7K77AuDtpbfcaO3O4rzFjQQGEtExYMpY",
  authDomain: "lgpms-273a5.firebaseapp.com",
  projectId: "lgpms-273a5",
  storageBucket: "lgpms-273a5.firebasestorage.app",
  messagingSenderId: "177262020893",
  appId: "1:177262020893:web:51108570a9695b780779f4",
  measurementId: "G-TL5H67RYVK",
};

// Initialize Firebase
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
// const analytics = getAnalytics(app);

export const auth = getAuth(app);
