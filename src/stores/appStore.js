import { create } from 'zustand';
import { APP_STATES } from '../config/constants';

// Debounce timer for onImageLost — Zappar fires visible/notVisible rapidly
let _lostTimer = null;
const LOST_DEBOUNCE_MS = 600;

export const useAppStore = create((set, get) => ({
  // App state
  appState: APP_STATES.PERMISSION,

  // Flags
  isTracking: false,
  isListening: false,
  isSpeaking: false,
  avatarVisible: false,
  conversationActive: false,
  avatarLoaded: false,

  // Audio volume for animations
  volumeLevel: 0,

  // Error
  error: null,

  // === ACTIONS ===

  setAppState: (state) => set({ appState: state }),

  setTracking: (value) => set({
    isTracking: value,
    avatarVisible: value,
    appState: value ? APP_STATES.TRACKING : APP_STATES.SCANNING
  }),

  setListening: (value) => set({ isListening: value }),
  setSpeaking: (value) => set({ isSpeaking: value }),
  setVolumeLevel: (level) => set({ volumeLevel: level }),
  setConversationActive: (value) => set({ conversationActive: value }),
  setAvatarLoaded: (value) => set({ avatarLoaded: value }),
  setError: (error) => set({ error }),
  clearError: () => set({ error: null }),

  // === COMPOSITE ACTIONS ===

  startExperience: () => set({
    appState: APP_STATES.SCANNING,
    error: null
  }),

  onImageFound: () => {
    // Cancel any pending "lost" transition
    if (_lostTimer) {
      clearTimeout(_lostTimer);
      _lostTimer = null;
    }
    if (get().isTracking) return; // already tracking
    console.log('[Store] Image target found');
    set({
      isTracking: true,
      avatarVisible: true,
      appState: APP_STATES.TRACKING
    });
  },

  onImageLost: () => {
    // Debounce: wait before actually marking as lost
    // Zappar flickers visible/notVisible in the same second
    if (_lostTimer) clearTimeout(_lostTimer);
    _lostTimer = setTimeout(() => {
      _lostTimer = null;
      console.log('[Store] Image target lost (debounced)');
      set({
        isTracking: false,
        avatarVisible: false,
        appState: APP_STATES.SCANNING
      });
    }, LOST_DEBOUNCE_MS);
  },

  reset: () => set({
    appState: APP_STATES.PERMISSION,
    isTracking: false,
    isListening: false,
    isSpeaking: false,
    avatarVisible: false,
    conversationActive: false,
    avatarLoaded: false,
    volumeLevel: 0,
    error: null
  })
}));
