# HoloMe - Panoramica Tecnica e Struttura Progetto

Questo documento descrive l'architettura, lo stack tecnologico e il flusso di dati dell'applicazione **HoloMe**, un'esperienza WebAR che visualizza un avatar olografico conversazionale sopra un biglietto da visita fisico.

## 🎯 Obiettivo del Progetto
Creare un assistente virtuale in Realtà Aumentata accessibile via web (WebAR) che appare quando l'utente inquadra uno specifico biglietto da visita. L'avatar deve poter dialogare in linguaggio naturale con lip-sync (sincronizzazione labiale) in tempo reale.

## 🛠 Tech Stack
- **Frontend Framework**: React 18 + Vite
- **AR Engine**: 8th Wall (Image Target Tracking)
- **3D Rendering**: Three.js
- **State Management**: Zustand
- **Conversational AI**: Vapi.ai (Speech-to-Text, LLM, Text-to-Speech)
- **Avatar Interaction**: Simli (Low-latency video streaming & Lip-sync)

---

## 📂 Struttura del Progetto

Il progetto segue una struttura modulare basata su feature e layer di responsabilità:

```
src/
├── stores/       # Gestione stato globale con Zustand
│   └── appStore.js   # Stati applicazione (scanning, tracking, listening, speak)
├── hooks/        # Integrazioni servizi esterni
│   ├── useVapi.js    # Logica per Vapi.ai (gestione audio in/out)
│   └── useSimli.js   # Logica per Simli (video stream avatar)
├── components/   # Componenti React
│   ├── Experience.jsx    # Scena AR principale (ponte tra React e 8th Wall)
│   ├── HologramAvatar.jsx # Mesh 3D con shader olografico personalizzato
│   └── ui/               # Interfaccia utente overlay (2D)
│       ├── PermissionScreen.jsx # Richiesta permessi device
│       ├── StatusBar.jsx        # Feedback visivo stato sistema
│       └── PushToTalk.jsx       # Interazione vocale
└── config/       # Costanti e configurazioni
```

---

## 🧩 Moduli Chiave e Responsabilità

### 1. State Management (`appStore.js`)
Centralizza lo stato dell'esperienza AR.
- **Stati principali**: `permission` -> `scanning` -> `tracking` -> `conversation`.
- **Flag reattivi**: `isTracking` (target visibile?), `isListening` (microfono on?), `isSpeaking` (avatar parla?).

### 2. AR & Rendering (`Experience.jsx` & `HologramAvatar.jsx`)
- **Experience.jsx**: Inizializza la pipeline 8th Wall. Gestisce gli eventi `reality.imagefound` e `reality.imagelost` per posizionare il contenuto 3D sopra il marker fisico ("business-card").
- **HologramAvatar.jsx**: Renderizza un piano 3D con una texture video (stream di Simli). Utilizza uno **shader custom** per applicare l'effetto "ologramma" (scanlines, tinta ciano, flicker, glow ai bordi e trasparenza).

### 3. Intelligenza Vocale (`useVapi.js`)
Gestisce l'intera pipeline conversazionale:
1.  Cattura l'audio utente.
2.  Invia a Vapi.ai (Deepgram per trascrizione -> OpenAI GPT-4o-mini per risposta -> ElevenLabs per voce).
3.  Riceve l'audio di risposta e gli eventi di inizio/fine parlato.

### 4. Avatar Visivo (`useSimli.js`)
Si connette alle API di Simli per ricevere uno stream video a bassissima latenza di un volto che si muove in sincrono con l'audio generato da Vapi.

---

## 🔄 Flusso Dati (Data Flow)

```mermaid
graph TD
    User[Utente] -->|Inquadra Biglietto| Camera[Camera Smartphone]
    Camera -->|Frame Video| 8thWall[8th Wall Engine]
    8thWall -->|Target Trovato| AppState[Zustand Store]
    
    AppState -->|Mostra Avatar| ReactScene[Scena Three.js]
    
    User -->|Premi e Parla| Mic[Microfono]
    Mic -->|Audio Input| Vapi[Vapi.ai]
    
    subgraph Cloud Processing
        Vapi -->|STT + LLM| LLM[GPT-4o]
        LLM -->|Risposta Testuale| TTS[ElevenLabs]
        TTS -->|Audio Output| Vapi
    end
    
    Vapi -->|Audio Response| AppState
    Vapi -->|Audio Data| Simli[Simli API]
    
    Simli -->|Video Stream Lip-synced| VideoTexture[Texture Video]
    VideoTexture -->|Update| Shader[Hologram Shader]
    Shader -->|Render| ReactScene
```

## 🚀 Punti di Forza dell'Architettura
1.  **Separazione Logica/View**: La logica AR e AI è separata dai componenti visivi tramite custom hooks.
2.  **Shader Personalizzati**: L'effetto ologramma è procedurale e reattivo all'audio (pulsa quando l'avatar parla).
3.  **Low Latency**: Integrazioni ottimizzate per Vapi e Simli garantiscono una conversazione fluida.
