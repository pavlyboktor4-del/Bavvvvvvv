/**
 * Authentication & Identity
 */
import { auth, db, storage } from './firebase-config.js';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  onAuthStateChanged,
  signOut 
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { doc, getDoc, setDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

class AuthManager {
  constructor() {
    this.authForm = document.getElementById('auth-form');
    this.authBtn = document.getElementById('auth-btn');
    this.emailInput = document.getElementById('email');
    this.passwordInput = document.getElementById('password');
    this.authModeToggle = document.getElementById('auth-mode-toggle');
    this.isLogin = true;

    this.init();
  }

  init() {
    this.authModeToggle?.addEventListener('click', () => {
      this.isLogin = !this.isLogin;
      document.getElementById('auth-title').textContent = this.isLogin ? 'Login to Portal' : 'Register Access';
      this.authBtn.textContent = this.isLogin ? 'Sync with Entity' : 'Create Identity';
      this.authModeToggle.textContent = this.isLogin ? 'Register Access' : 'Login to Portal';
    });

    this.authForm?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = this.emailInput.value;
      const password = this.passwordInput.value;

      try {
        if (this.isLogin) {
          const userCredential = await signInWithEmailAndPassword(auth, email, password);
          console.log("Logged in:", userCredential.user.uid);
        } else {
          const userCredential = await createUserWithEmailAndPassword(auth, email, password);
          // Initial user setup in Firestore
          await setDoc(doc(db, "Users", userCredential.user.uid), {
            uid: userCredential.user.uid,
            name: email.split('@')[0], // Default name from email
            role: "Member", // Default role
            avatarURL: `https://api.dicebear.com/7.x/avataaars/svg?seed=${userCredential.user.uid}`,
            teamCode: "TEAM01",
            projectCode: "PROJ01"
          });
          console.log("Registered:", userCredential.user.uid);
        }
      } catch (error) {
        alert(error.message);
      }
    });
  }

  async getUserData(uid) {
    const docRef = doc(db, "Users", uid);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data();
    }
    return null;
  }

  async logout() {
    await signOut(auth);
    window.location.reload();
  }
}

export const authManager = new AuthManager();
