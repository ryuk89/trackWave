/**
 * storage.js
 * Handles saving and retrieving user data from LocalStorage
 * Stores: API Key, User Profile, Streaks, XP, and Roadmap progress.
 */

const STORAGE_KEY = 'pathfinder_ai_data';

const defaultState = {
  geminiApiKey: null,
  user: {
    name: 'Student',
    email: ''
  },
  gamification: {
    xp: 0,
    streak: 0,
    lastActiveDate: null
  },
  learning: {
    targetSkill: null,
    totalDays: 0,
    hoursPerDay: 0,
    currentLevel: null,
    roadmapId: null // Reference to current roadmap
  },
  roadmaps: [], // Array of generated roadmaps
  notes: [] // Saved notes
};

class StorageManager {
  constructor() {
    this.state = this._loadState();
  }

  _loadState() {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (data) {
        return { ...JSON.parse(JSON.stringify(defaultState)), ...JSON.parse(data) };
      }
    } catch (e) {
      console.error('Error loading state from localStorage', e);
    }
    return JSON.parse(JSON.stringify(defaultState));
  }

  _saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
      
      // Async sync to Firebase if available and user is valid
      if (window.firebaseDb && this.state.user && this.state.user.name && this.state.user.name !== 'Student') {
        const docRef = window.firebaseDb.collection('users').doc(this.state.user.name);
        
        // Calculate progress stats for explicit viewing in Firebase Console
        let completedDaysList = [];
        let totalDaysCount = 0;
        let inProgressDaysCount = 0;
        
        const currentRm = this.getCurrentRoadmap();
        if (currentRm && currentRm.data) {
          try {
            completedDaysList = currentRm.progress || [];
            const parsed = JSON.parse(currentRm.data);
            if (parsed && parsed.stages) {
                parsed.stages.forEach(s => totalDaysCount += s.days.length);
                inProgressDaysCount = totalDaysCount - completedDaysList.length;
            }
          } catch(e) {}
        }

        // We build a complete payload that explicitly pulls out the requested data
        const firebasePayload = {
            ...this.state,
            stats: {
                xp: this.state.gamification.xp,
                streak: this.state.gamification.streak,
                daysCompleted: completedDaysList.length,
                daysInProgress: inProgressDaysCount,
                completedDayNumbers: completedDaysList
            },
            updatedAt: new Date().toISOString()
        };

        // Overwrite document with current complete state + stats
        docRef.set(firebasePayload).catch((e) => console.error('Firebase sync error', e));
      }
    } catch (e) {
      console.error('Error saving state to localStorage', e);
    }
  }

  async loadFromFirebase(username) {
    if (!window.firebaseDb) return false;
    try {
      const docRef = window.firebaseDb.collection('users').doc(username);
      const docSnap = await docRef.get();
      if (docSnap.exists) {
        this.state = { ...JSON.parse(JSON.stringify(defaultState)), ...docSnap.data() };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
        return true;
      } else {
        // Clear local state for new user
        this.resetAll();
        return false;
      }
    } catch (e) {
      console.error('Error loading state from Firebase', e);
    }
    return false;
  }

  // API Key Management
  setApiKeys(geminiKey) {
    this.state.geminiApiKey = geminiKey;
    this._saveState();
  }

  getGeminiKey() {
    return this.state.geminiApiKey;
  }
  
  clearApiKeys() {
      this.state.geminiApiKey = null;
      this._saveState();
  }

  // Gamification
  addXP(amount) {
    this.state.gamification.xp += amount;
    this._saveState();
    return this.state.gamification.xp;
  }

  updateStreak() {
    const today = new Date().toISOString().split('T')[0];
    const lastActive = this.state.gamification.lastActiveDate;

    if (!lastActive) {
      this.state.gamification.streak = 1;
    } else {
      const lastDate = new Date(lastActive);
      const currentDate = new Date(today);
      const diffTime = Math.abs(currentDate - lastDate);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays === 1) {
        this.state.gamification.streak += 1;
      } else if (diffDays > 1) {
        this.state.gamification.streak = 1; // Reset streak
      }
      // if diffDays === 0, same day, do nothing to streak
    }

    this.state.gamification.lastActiveDate = today;
    this._saveState();
    return this.state.gamification.streak;
  }
  
  getGamificationStats() {
      return this.state.gamification;
  }

  // Roadmaps
  saveRoadmap(roadmapData) {
    const roadmapId = 'rm_' + Date.now();
    const newRoadmap = {
      id: roadmapId,
      createdAt: new Date().toISOString(),
      skill: this.state.learning.targetSkill,
      data: roadmapData, // The raw structured response from Ollama
      progress: [] // track completed days
    };
    
    this.state.roadmaps.push(newRoadmap);
    this.state.learning.roadmapId = roadmapId;
    this._saveState();
    return roadmapId;
  }

  getCurrentRoadmap() {
    if (!this.state.learning.roadmapId) return null;
    return this.state.roadmaps.find(rm => rm.id === this.state.learning.roadmapId);
  }

  // Notes
  saveNote(moduleId, content) {
    this.state.notes.push({
      id: 'note_' + Date.now(),
      moduleId,
      content,
      createdAt: new Date().toISOString()
    });
    this._saveState();
  }
  
  // Utility for resetting
  resetAll() {
      this.state = JSON.parse(JSON.stringify(defaultState));
      this._saveState();
  }

  logout() {
      this.state = JSON.parse(JSON.stringify(defaultState));
      localStorage.removeItem(STORAGE_KEY);
      window.location.href = 'index.html';
  }
}

// Global instance
window.storage = new StorageManager();
