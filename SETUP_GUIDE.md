# 🚀 Guida Setup HoloMe - Passo per Passo

## ✅ Stato Attuale
- Codice AR: **COMPLETO** (95%)
- Dipendenze: **INSTALLATE**
- Build: **FUNZIONANTE**

## 📋 Cosa Manca (2 step)

### STEP 1: Generare file AR target (5 min)
### STEP 2: Configurare API keys (10 min)

---

## 📍 STEP 1: Generare `business-card.mind`

Hai già il biglietto da visita (immagine). Ora convertilo in formato `.mind`:

### 1.1 Apri il Compiler
Vai su: **https://hiukim.github.io/mind-ar-js-doc/tools/compile**

### 1.2 Carica l'immagine
- Trascina l'immagine del biglietto nell'area di upload
- Oppure clicca "Choose File" e seleziona il file

**Requisiti immagine**:
- Formato: JPG o PNG
- Dimensione consigliata: 1024×768 o superiore
- Buon contrasto (elementi distintivi visibili)

### 1.3 Compila
- Clicca "Start" (o equivalente)
- Aspetta 10-30 secondi
- Vedrai "Compiling..." → "Done!"

### 1.4 Scarica
- Clicca "Download Compiled"
- Salverà un file chiamato `targets.mind`

### 1.5 Posiziona nel progetto
```bash
# Rinomina il file
targets.mind → business-card.mind

# Spostalo in:
e:\sito\holeme\public\business-card.mind
```

**Verifica**: Il file deve essere in `e:\sito\holeme\public\business-card.mind`

---

## 🔑 STEP 2: Configurare API Keys

### 2.1 Vapi (Conversazione AI)

#### Registrazione
1. Vai su: **https://vapi.ai**
2. Clicca "Sign Up"
3. Registrati con email o Google

#### Ottieni Public Key
1. Dashboard → **Settings** → **API Keys**
2. Copia la "Public Key"
3. Incolla in `.env.local` → `VITE_VAPI_PUBLIC_KEY`

#### Crea Assistant
1. Dashboard → **Assistants** → **Create Assistant**
2. Configurazione:
   - **Name**: HoloMe Assistant
   - **Transcriber**: Deepgram Nova-2
     - Language: **Italian (it)**
   - **Model**: OpenAI GPT-4o-mini
     - System Prompt:
       ```
       Sei un assistente virtuale italiano amichevole e professionale.
       Rispondi in modo conciso e naturale.
       Ti presenti come l'avatar digitale del proprietario del biglietto da visita.
       Puoi fornire informazioni di contatto e rispondere a domande generali.
       ```
   - **Voice**: ElevenLabs
     - Voice ID: `pNInz6obpgDQGcFmaJgB` (voce italiana)
3. Salva → Copia "Assistant ID"
4. Incolla in `.env.local` → `VITE_VAPI_ASSISTANT_ID`

---

### 2.2 Simli (Avatar Lip-sync)

#### Registrazione
1. Vai su: **https://simli.com**
2. Clicca "Get Started" o "Sign Up"
3. Registrati con email

#### Ottieni API Key
1. Dashboard → **Settings** → **API Keys**
2. Clicca "Create API Key"
3. Copia la chiave (inizia con `sk_`)
4. Incolla in `.env.local` → `VITE_SIMLI_API_KEY`

#### Face ID (opzionale)
- **Default**: `tmp9i8bbq7c` (già configurato, avatar demo)
- **Custom**: Puoi caricare il tuo volto in Dashboard → Faces

---

## 📝 File `.env.local` Finale

Dopo aver completato gli step, il file deve essere così:

```env
# Simli (Avatar Lip-sync)
VITE_SIMLI_API_KEY=sk_xxxxxxxxxxxxxxxxxx  # La tua chiave Simli
VITE_SIMLI_FACE_ID=tmp9i8bbq7c            # OK così

# Vapi (Conversazione AI)
VITE_VAPI_PUBLIC_KEY=xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx  # La tua chiave Vapi
VITE_VAPI_ASSISTANT_ID=xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx  # Il tuo Assistant ID
```

---

## ✅ Verifica Setup

### Checklist finale:
- [ ] File `e:\sito\holeme\public\business-card.mind` esiste
- [ ] `.env.local` ha tutte le chiavi reali (non placeholder)
- [ ] Nessun `your_xxx_here` rimasto

---

## 🧪 STEP 3: Test Locale

### 3.1 Avvia dev server
```bash
npm run dev
```

### 3.2 Test su mobile (richiede HTTPS)

**Opzione A: ngrok**
```bash
# Terminal separato
ngrok http 5173
```
Copia l'URL `https://xxxx.ngrok.io` e aprilo su smartphone

**Opzione B: Vercel Deploy**
```bash
npm run build
vercel --prod
```

### 3.3 Cosa testare
1. ✅ Camera si attiva
2. ✅ Inquadra biglietto → console "Biglietto trovato!"
3. ✅ Avatar appare sopra biglietto
4. ✅ Premi push-to-talk → parla
5. 🔴 **CRITICO**: Verifica console per audio bridge:
   - "🎯 Tentativo estrazione audio track..."
   - "✅ Metodo X: Track trovato..."
   - "🔊 Bridging Vapi audio → Simli"
6. 🔴 **CRITICO**: Avatar muove labbra in sincrono

---

## 🚀 STEP 4: Deploy Vercel

### 4.1 Build
```bash
npm run build
```

### 4.2 Deploy
```bash
vercel --prod
```

### 4.3 Configura Environment Variables su Vercel
Dashboard → Settings → Environment Variables:
- `VITE_VAPI_PUBLIC_KEY`
- `VITE_VAPI_ASSISTANT_ID`
- `VITE_SIMLI_API_KEY`
- `VITE_SIMLI_FACE_ID`

### 4.4 Redeploy
Dopo aver aggiunto le variabili, fai un nuovo deploy.

---

## 🆘 Troubleshooting

### Errore: "MindAR CDN non caricato"
- Ricarica la pagina
- Verifica connessione internet

### Errore: "Target non trovato"
- Illuminazione scarsa → Testa in ambiente ben illuminato
- Biglietto troppo lontano → Tieni a 20-30cm
- File `.mind` corrotto → Rigenera con immagine migliore

### Errore: "Invalid API Key"
- Verifica di aver copiato la chiave completa
- Controlla spazi extra all'inizio/fine
- Rigenera la chiave se necessario

### Audio non funziona
- Verifica console per log bridge audio
- Controlla che le API keys siano corrette
- Prova a ricaricare la pagina

### Lip-sync non sincronizza
- Verifica Face ID in Simli dashboard
- Usa `tmp9i8bbq7c` come fallback
- Controlla console per errori Simli

---

## 📞 Supporto

Se qualcosa non funziona, controlla:
1. Console browser (F12)
2. Vapi dashboard (crediti disponibili?)
3. Simli dashboard (minuti disponibili?)
4. Log Vercel (se in produzione)
