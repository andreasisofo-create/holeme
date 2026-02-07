# 🎭 Avatar Simli Disponibili

## Avatar Attualmente Configurato

**Face ID**: `tmp9i8bbq7c`
- Avatar demo professionale maschio
- Già configurato in `.env.local` ✅
- Pronto per il test

---

## Come Vedere Altri Avatar Disponibili

### Opzione 1: Dashboard Simli
1. Vai su https://app.simli.com
2. Sezione "Create Avatar" → "From Existing Face"
3. Vedrai la galleria di avatar predefiniti
4. Copia il Face ID dell'avatar che preferisci

### Opzione 2: Avatar Comuni
Alcuni Face ID noti (da verificare su dashboard):
- `tmp9i8bbq7c` - Uomo professionale (ATTUALE)
- Altri disponibili nella dashboard

---

## 🚀 Test Immediato

### Setup Attuale (PRONTO)
```env
VITE_SIMLI_API_KEY=fumffco3zrjhvqre6lw8j ✅
VITE_SIMLI_FACE_ID=tmp9i8bbq7c ✅
VITE_VAPI_PUBLIC_KEY=e7adb915-23fa-4a6c-8aec-07f344fca135 ✅
VITE_VAPI_ASSISTANT_ID=45383127-39e0-45c7-a8fb-0441a679fe5e ✅
```

**Dev Server**: http://192.168.1.16:5173/ ✅

---

## 📱 Opzioni per Testare su Mobile

### A) Rete Locale (Stesso WiFi)
**Pro**: Immediato, nessun tool extra
**Contro**: Richiede HTTPS per camera (potrebbe non funzionare)

1. Smartphone sulla stessa WiFi
2. Apri browser mobile
3. Vai su: `http://192.168.1.16:5173/`

### B) ngrok (HTTPS - CONSIGLIATO)
**Pro**: HTTPS garantito, funziona sempre
**Contro**: Richiede installazione ngrok

1. Installa ngrok: https://ngrok.com/download
2. Esegui in nuovo terminale:
   ```bash
   ngrok http 5173
   ```
3. Copia URL HTTPS (es: `https://xxxx.ngrok-free.app`)
4. Apri su mobile

---

## 🎯 Cosa Testare

1. **Permessi Camera** ✅
2. **Tracking AR** 🎯 (inquadra biglietto)
3. **Avatar Appare** 👤
4. **Push-to-Talk** 🎤 (parla con l'avatar)
5. **Lip-Sync** 👄 (verifica movimento labbra)

---

## 🔄 Cambiare Avatar Dopo

Quando il tuo avatar personalizzato sarà pronto:

1. Vai su https://app.simli.com → Your Avatars
2. Copia il nuovo Face ID
3. Aggiorna `.env.local`:
   ```env
   VITE_SIMLI_FACE_ID=nuovo_face_id_qui
   ```
4. Riavvia server: `npm run dev`

---

## 💡 Prossimo Step

**Vuoi testare subito?**
- Se hai ngrok → Configuriamolo
- Altrimenti → Prova con rete locale

**Oppure vuoi prima scegliere un altro avatar demo dalla dashboard Simli?**
