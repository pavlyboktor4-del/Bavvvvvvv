/**
 * Main Application Entry Point
 */
import { authManager } from './auth.js';
import { uiManager } from './ui.js';
import { dashboardManager } from './dashboard.js';
import { auth, db } from './firebase-config.js';
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// Expose for verification/debugging
window.nexflow = { ui: uiManager, auth: authManager, dashboard: dashboardManager };

onAuthStateChanged(auth, async (user) => {
  if (user) {
    const userData = await authManager.getUserData(user.uid);
    if (userData) {
      await dashboardManager.initDashboard(userData);
    } else {
      console.error("No user data found for logged-in user.");
    }
  } else {
    // Show login/auth page
    document.getElementById('auth-page').classList.remove('hidden');
    document.getElementById('dashboard-page').classList.add('hidden');
    document.getElementById('reveal-layer').classList.add('hidden');
  }
});
