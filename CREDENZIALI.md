# Configurazione Credenziali HoloMe

## File da Modificare: `.env.local`

Sostituisci i placeholder con le tue credenziali reali:

```env
# Simli (Avatar Lip-sync)
VITE_SIMLI_API_KEY=sk_xxxxxxxxxxxxxxxxxxxxxxxx
VITE_SIMLI_FACE_ID=tmp9i8bbq7c

# Vapi (Conversazione AI)
VITE_VAPI_PUBLIC_KEY=xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
VITE_VAPI_ASSISTANT_ID=xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
```

---

## Come Ottenere le Credenziali

### 1. Vapi (https://vapi.ai)

**Registrazione**:
1. Vai su https://vapi.ai
2. Clicca "Sign Up"
3. Registrati con email/Google

**Ottieni Public Key**:
1. Dashboard → Settings → API Keys
2. Copia "Public Key" (inizia con lettere/numeri)
3. Incolla in `VITE_VAPI_PUBLIC_KEY`

**Crea Assistant**:
1. Dashboard → Assistants → Create Assistant
2. Configurazione:
   - **Name**: HoloMe Assistant
   - **Transcriber**: Deepgram Nova-2
     - Language: Italian (it)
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
     - Oppure scegli altra voce italiana dalla lista
3. Salva → Copia "Assistant ID"
4. Incolla in `VITE_VAPI_ASSISTANT_ID`

**Costi Vapi**:
- Piano gratuito: $5 crediti iniziali
- Pay-as-you-go: ~$0.10-0.20 per minuto di conversazione
- Include Deepgram + OpenAI + ElevenLabs

---

### 2. Simli (https://simli.com)

**Registrazione**:
1. Vai su https://simli.com
2. Clicca "Get Started" o "Sign Up"
3. Registrati con email

**Ottieni API Key**:
1. Dashboard → Settings → API Keys
2. Clicca "Create API Key"
3. Copia la chiave (inizia con `sk_`)
4. Incolla in `VITE_SIMLI_API_KEY`

**Face ID**:
- **Default**: `tmp9i8bbq7c` (avatar demo gratuito)
- **Custom**: Puoi caricare il tuo volto
  1. Dashboard → Faces → Upload Face
  2. Carica foto frontale, ben illuminata
  3. Copia Face ID generato
  4. Sostituisci in `VITE_SIMLI_FACE_ID`

**Costi Simli**:
- Piano gratuito: 100 minuti/mese
- Pro: $29/mese per 1000 minuti
- Enterprise: Custom pricing

---

## Verifica Configurazione

Dopo aver inserito le credenziali:

```bash
# Riavvia dev server
npm run dev
```

**Test**:
1. Apri console browser (F12)
2. Cerca errori tipo:
   - ❌ "VAPI public key non configurata"
   - ❌ "Simli API key non configurata"
3. Se non vedi errori → ✅ Configurazione corretta

---

## Sicurezza

⚠️ **IMPORTANTE**:
- NON committare `.env.local` su Git (già in `.gitignore`)
- NON condividere le API keys pubblicamente
- Su Vercel, inserisci le variabili in Settings → Environment Variables

---

## Troubleshooting

### Errore: "Invalid API Key"
- Verifica di aver copiato la chiave completa
- Controlla spazi extra all'inizio/fine
- Rigenera la chiave se necessario

### Errore: "Assistant not found"
- Verifica che l'Assistant ID sia corretto
- Controlla che l'assistant sia attivo in Vapi dashboard

### Errore: "Face not found"
- Verifica Face ID in Simli dashboard
- Usa `tmp9i8bbq7c` come fallback
