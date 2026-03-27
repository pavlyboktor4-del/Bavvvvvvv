/**
 * Dashboard & Task Management
 */
import { uiManager } from './ui.js';
import { particleSystem } from './canvas.js';
import { db } from './firebase-config.js';
import { 
  collection, 
  query, 
  where, 
  onSnapshot,
  orderBy
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

class DashboardManager {
  constructor() {
    this.currentRole = 'Member';
    this.userData = null;
  }

  async initDashboard(userData) {
    this.userData = userData;
    this.currentRole = userData.role;

    // Trigger Reveal Animation
    await uiManager.runRevealSequence(userData);

    // Initial Dashboard Setup
    this.renderSidebar();
    this.startRealtimeListeners();
  }

  renderSidebar() {
    const nav = document.querySelector('.sidebar-nav');
    document.getElementById('user-role').textContent = this.currentRole;
    
    nav.innerHTML = `
      <a href="#" class="nav-item">Dashboard</a>
      <a href="#" class="nav-item">Tasks</a>
      ${this.currentRole === 'Manager' || this.currentRole === 'Leader' ? '<a href="#" class="nav-item" id="nav-meets">Team Meets</a>' : ''}
      ${this.currentRole === 'Manager' ? '<a href="#" class="nav-item">Analytics</a>' : ''}
    `;

    document.getElementById('nav-meets')?.addEventListener('click', () => {
        this.toggleMeetingModule(true, this.currentRole === 'Manager' ? 'Project Meet' : 'Team Meet');
    });

    document.getElementById('logout-btn')?.addEventListener('click', () => {
        import('./auth.js').then(m => m.authManager.logout());
    });
  }

  toggleMeetingModule(show, type = 'Team Meet') {
      const meet = document.getElementById('meeting-module');
      if (show) {
          meet.classList.remove('hidden');
          document.getElementById('meet-type').textContent = type;
      } else {
          meet.classList.add('hidden');
      }
  }

  startRealtimeListeners() {
    // 1. Task Listener
    const tasksQuery = query(collection(db, "Tasks"), where("teamCode", "==", this.userData.teamCode));
    onSnapshot(tasksQuery, (snapshot) => {
        const tasks = [];
        snapshot.forEach(doc => tasks.push({ id: doc.id, ...doc.data() }));
        this.renderTasks(tasks);
        
        // Check for Urgent tasks
        const hasUrgent = tasks.some(t => t.priority === 'Urgent');
        this.setSystemAlert(hasUrgent);
    });

    // 2. Project Status Listener (Mocked or from Firestore)
    // For this entity, we'll listen to a "System" collection
    const statusDoc = doc(db, "System", "ProjectStatus");
    onSnapshot(statusDoc, (doc) => {
        if (doc.exists()) {
            const status = doc.data().status;
            this.handleProjectStatus(status);
        }
    });

    // Handle Meeting UI Close
    document.getElementById('close-meet')?.addEventListener('click', () => this.toggleMeetingModule(false));
  }

  renderTasks(tasks) {
      const grid = document.getElementById('tasks-grid');
      grid.innerHTML = '';

      // Role-based filtering
      const filteredTasks = this.currentRole === 'Member' 
        ? tasks.filter(t => t.assignedTo === this.userData.uid || !t.assignedTo)
        : tasks;

      filteredTasks.forEach(task => {
          const card = document.createElement('div');
          card.className = `task-card interactive-card ${task.priority.toLowerCase()}`;
          card.innerHTML = `
              <h3>${task.title}</h3>
              <p>Status: ${task.status}</p>
              <div class="priority-tag">${task.priority}</div>
          `;

          // Apply Tilt Effect
          card.addEventListener('mousemove', (e) => uiManager.handleTilt(card, e));
          card.addEventListener('mouseleave', () => uiManager.resetTilt(card));

          grid.appendChild(card);
      });
  }

  handleProjectStatus(status) {
      const badge = document.getElementById('project-status');
      badge.textContent = status;
      
      if (status === 'Critical') {
          uiManager.setAccentColor('#ff00ff'); // Vivid Magenta
          particleSystem.setVelocityMultiplier(3);
          badge.style.backgroundColor = '#ff00ff';
      } else {
          uiManager.setAccentColor('#00ffff'); // Cyan
          particleSystem.setVelocityMultiplier(1);
          badge.style.backgroundColor = '#00ffff';
      }
  }

  setSystemAlert(isUrgent) {
      if (isUrgent) {
          document.body.classList.add('system-alert');
      } else {
          document.body.classList.remove('system-alert');
      }
  }
}

export const dashboardManager = new DashboardManager();
