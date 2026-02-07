# 🎭 Guida: Caricare Avatar Personalizzato su Simli

## 📸 Foto Ricevuta
Ottima foto! Sfondo neutro, viso frontale, buona illuminazione - perfetta per Simli.

---

## 🎯 Due Metodi per Caricare l'Avatar

### METODO 1: Dashboard Web (CONSIGLIATO - Più Semplice)

#### Step 1: Accedi alla Dashboard
1. Vai su **https://app.simli.com**
2. Login con le tue credenziali

#### Step 2: Carica l'Avatar
1. Cerca la sezione **"Create Avatar"** o **"Your Avatars"**
2. Clicca **"Upload"** o **"Create New Avatar"**
3. Seleziona la foto che mi hai inviato
4. Aspetta la processazione (può richiedere **alcune ore**)

#### Step 3: Ottieni il Face ID
1. Una volta processato, vedrai il tuo avatar nella lista
2. Copia il **Face ID** (formato: `xxxxxxxxxxxxx`)
3. Aggiorna `.env.local`:
   ```env
   VITE_SIMLI_FACE_ID=il_tuo_nuovo_face_id
   ```

---

### METODO 2: API (Programmatico)

Se preferisci usare l'API, posso creare uno script:

```bash
curl --request POST \
  --url https://api.simli.ai/generateFaceID \
  --header 'Content-Type: multipart/form-data' \
  --header 'api-key: fumffco3zrjhvqre6lw8j' \
  --form 'image=@path/to/your/photo.jpg' \
  --form 'face_name=HoloMe Avatar'
```

**Risposta**:
```json
{
  "request_id": "xxxxx",
  "status": "processing"
}
```

Poi verificare lo stato:
```bash
curl --request POST \
  --url https://api.simli.ai/getRequestStatus \
  --header 'api-key: fumffco3zrjhvqre6lw8j' \
  --header 'Content-Type: application/json' \
  --data '{"request_id": "xxxxx"}'
```

Quando `status: "completed"`, riceverai il `face_id`.

---

## ⏱️ Tempi di Processazione

**IMPORTANTE**: La creazione dell'avatar richiede **alcune ore** (2-6 ore tipicamente).

Durante l'attesa:
- ✅ Puoi continuare a usare l'avatar demo (`tmp9i8bbq7c`)
- ✅ Puoi testare l'app con il demo
- ✅ Una volta pronto, basta cambiare il Face ID

---

## 🔄 Aggiornare Face ID nel Progetto

Una volta ottenuto il tuo Face ID:

1. **Apri** `.env.local`
2. **Modifica**:
   ```env
   VITE_SIMLI_FACE_ID=il_tuo_nuovo_face_id
   ```
3. **Riavvia** il dev server:
   ```bash
   # Ctrl+C per fermare
   npm run dev
   ```

---

## 💡 Raccomandazioni Foto

La tua foto è già ottima, ma per riferimento futuro:

✅ **Buone Pratiche**:
- Viso frontale, sguardo in camera
- Sfondo neutro (bianco/grigio)
- Buona illuminazione uniforme
- Espressione neutra o sorriso leggero
- Alta risoluzione (almeno 512×512px)

❌ **Evitare**:
- Foto di profilo o angolate
- Sfondi complessi o disordinati
- Illuminazione scarsa o ombre forti
- Occhiali da sole o accessori che coprono il viso
- Foto sfocate o a bassa risoluzione

---

## 🎯 Prossimi Step

### Opzione A: Dashboard (Consigliato)
1. Vai su https://app.simli.com
2. Carica la foto
3. Aspetta processazione (2-6 ore)
4. Copia Face ID
5. Aggiorna `.env.local`

### Opzione B: API
1. Dimmi e creo lo script di upload
2. Esegui lo script
3. Monitora lo stato
4. Aggiorna `.env.local` quando pronto

**Quale metodo preferisci?**

---

## 📝 Note Importanti

- **Abbonamento**: Hai già attivato l'abbonamento ✅
- **API Key**: Già configurata (`fumffco3zrjhvqre6lw8j`) ✅
- **Crediti**: Verifica dashboard per minuti disponibili
- **Testing**: Puoi testare subito con avatar demo mentre aspetti il tuo

---

## 🆘 Troubleshooting

### "Upload Failed"
- Verifica formato immagine (JPG, PNG)
- Riduci dimensione se troppo grande (max ~10MB)
- Prova con browser diverso

### "Processing Stuck"
- Normale se richiede ore
- Controlla email per notifiche
- Contatta support Simli se oltre 24h

### "Face Not Detected"
- Foto troppo scura o sfocata
- Viso non frontale
- Prova con foto diversa
