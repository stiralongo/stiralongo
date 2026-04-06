// Import Firebase SDKs
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.11.0/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.11.0/firebase-auth.js";
import { getFirestore, collection, addDoc, onSnapshot, query, orderBy } from "https://www.gstatic.com/firebasejs/10.11.0/firebase-firestore.js";

// TODO: Replace with your Firebase project config
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// DOM elements
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const loginBtn = document.getElementById("login-btn");
const signupBtn = document.getElementById("signup-btn");
const logoutBtn = document.getElementById("logout-btn");
const authStatus = document.getElementById("auth-status");
const authSection = document.getElementById("auth-section");
const dataSection = document.getElementById("data-section");
const itemInput = document.getElementById("item-input");
const addBtn = document.getElementById("add-btn");
const itemsList = document.getElementById("items-list");

// Auth state listener
onAuthStateChanged(auth, (user) => {
  if (user) {
    authStatus.textContent = `Logged in as: ${user.email}`;
    loginBtn.style.display = "none";
    signupBtn.style.display = "none";
    logoutBtn.style.display = "inline-block";
    dataSection.style.display = "block";
    loadItems(user.uid);
  } else {
    authStatus.textContent = "Not logged in.";
    loginBtn.style.display = "inline-block";
    signupBtn.style.display = "inline-block";
    logoutBtn.style.display = "none";
    dataSection.style.display = "none";
    itemsList.innerHTML = "";
  }
});

// Sign up
signupBtn.addEventListener("click", async () => {
  try {
    await createUserWithEmailAndPassword(auth, emailInput.value, passwordInput.value);
  } catch (err) {
    authStatus.textContent = `Error: ${err.message}`;
  }
});

// Login
loginBtn.addEventListener("click", async () => {
  try {
    await signInWithEmailAndPassword(auth, emailInput.value, passwordInput.value);
  } catch (err) {
    authStatus.textContent = `Error: ${err.message}`;
  }
});

// Logout
logoutBtn.addEventListener("click", () => signOut(auth));

// Add item to Firestore
addBtn.addEventListener("click", async () => {
  const user = auth.currentUser;
  if (!user || !itemInput.value.trim()) return;
  try {
    await addDoc(collection(db, "users", user.uid, "items"), {
      text: itemInput.value.trim(),
      createdAt: new Date()
    });
    itemInput.value = "";
  } catch (err) {
    console.error("Error adding item:", err);
  }
});

// Load items from Firestore in real-time
function loadItems(uid) {
  const q = query(collection(db, "users", uid, "items"), orderBy("createdAt", "desc"));
  onSnapshot(q, (snapshot) => {
    itemsList.innerHTML = "";
    snapshot.forEach((doc) => {
      const li = document.createElement("li");
      li.textContent = doc.data().text;
      itemsList.appendChild(li);
    });
  });
}
