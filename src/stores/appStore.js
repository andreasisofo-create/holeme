import { create } from 'zustand';

export const useAppStore = create((set, get) => ({
    // Stati applicazione
    appState: 'permission', // 'permission' | 'scanning' | 'tracking' | 'conversation'
    isTracking: false,
    isListening: false,
    isSpeaking: false,
    error: null,

    // Avatar
    avatarVisible: false,
    volumeLevel: 0,

    // Azioni
    setAppState: (state) => set({ appState: state }),
    setTracking: (value) => set({ isTracking: value, avatarVisible: value }),
    setListening: (value) => set({ isListening: value }),
    setSpeaking: (value) => set({ isSpeaking: value }),
    setVolumeLevel: (level) => set({ volumeLevel: level }),
    setError: (error) => set({ error }),

    startExperience: () => set({ appState: 'scanning' }),

    onImageFound: () => set({
        isTracking: true,
        avatarVisible: true,
        appState: 'tracking'
    }),

    onImageLost: () => set({
        isTracking: false,
        avatarVisible: false,
        appState: 'scanning'
    }),
}));
