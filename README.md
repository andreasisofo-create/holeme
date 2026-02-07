# HoloMe - Avatar AR Interattivo

Un'esperienza di Realtà Aumentata che trasforma il tuo biglietto da visita in un assistente virtuale parlante.

## 🎯 Caratteristiche

- **AR Tracking**: Riconoscimento del biglietto da visita tramite MindAR
- **Avatar Olografico**: Effetti shader personalizzati con Three.js
- **Conversazione AI**: Assistente vocale italiano con Vapi (Deepgram + GPT-4 + ElevenLabs)
- **Lip-sync**: Sincronizzazione labiale realistica con Simli
- **Mobile-First**: Ottimizzato per smartphone

## 📋 Setup

### 1. Installazione Dipendenze
```bash
npm install
```

### 2. Configurazione Variabili Ambiente

Crea il file `.env.local` con:

```env
# Vapi (Conversazione AI)
VITE_VAPI_PUBLIC_KEY=your_vapi_public_key
VITE_VAPI_ASSISTANT_ID=your_assistant_id

# Simli (Avatar Lip-sync)
VITE_SIMLI_API_KEY=your_simli_api_key
VITE_SIMLI_FACE_ID=tmp9i8bbq7c
```

### 3. Generare il Target AR

1. Vai su: https://hiukim.github.io/mind-ar-js-doc/tools/compile
2. Carica l'immagine del tuo biglietto da visita
3. Clicca "Start" per compilare
4. Scarica il file `targets.mind`
5. Rinominalo in `business-card.mind`
6. Posizionalo nella cartella `public/`

### 4. Avvio Sviluppo

```bash
npm run dev
```

Per testare su mobile (richiesto per AR):
```bash
ngrok http 5173
```

## 🏗️ Architettura

```
src/
├── components/
│   ├── Experience.jsx          # Scena AR principale
│   ├── MindARController.jsx    # Gestione tracking
│   ├── HologramAvatar.jsx      # Avatar con shader
│   └── ui/
│       ├── PushToTalk.jsx      # Controllo conversazione
│       ├── StatusBar.jsx       # Indicatori stato
│       └── PermissionScreen.jsx
├── hooks/
│   ├── useVapi.js             # Hook conversazione AI
│   └── useSimli.js            # Hook lip-sync avatar
└── stores/
    └── appStore.js            # State management (Zustand)
```

## 🔊 Flusso Audio (Vapi → Simli)

Il bridge audio utilizza 4 metodi di estrazione fallback:

1. **Direct Call Access**: `vapi.call.participants()`
2. **getUserMedia Hook**: Intercettazione stream
3. **Internal Polling**: Ricerca proprietà nascoste
4. **Custom Events**: Listener `track-started`

## 🚀 Deploy

```bash
npm run build
vercel --prod
```

Ricorda di configurare le variabili ambiente su Vercel.

## 📱 Utilizzo

1. Apri l'app su smartphone
2. Consenti accesso alla fotocamera
3. Inquadra il biglietto da visita
4. Quando l'avatar appare, tieni premuto il pulsante per parlare
5. L'avatar risponderà con lip-sync sincronizzato

## 🛠️ Stack Tecnologico

- **Framework**: React + Vite
- **AR**: MindAR (image tracking)
- **3D**: React Three Fiber + Three.js
- **AI Voice**: Vapi (Deepgram STT + GPT-4 + ElevenLabs TTS)
- **Lip-sync**: Simli
- **State**: Zustand

## 📄 Licenza

MIT
