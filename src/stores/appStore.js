import { create } from 'zustand';
import { APP_STATES } from '../config/constants';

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
    console.log('[Store] Image target found');
    set({
      isTracking: true,
      avatarVisible: true,
      appState: APP_STATES.TRACKING
    });
  },

  onImageLost: () => {
    console.log('[Store] Image target lost');
    set({
      isTracking: false,
      avatarVisible: false,
      appState: APP_STATES.SCANNING
    });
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
