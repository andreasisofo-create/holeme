# 🚀 Setup ngrok per Test Mobile

## Installazione Rapida ngrok

### Metodo 1: Download Diretto (CONSIGLIATO)

1. **Scarica ngrok**:
   - Vai su: https://ngrok.com/download
   - Clicca "Download for Windows"
   - Salva il file ZIP

2. **Estrai**:
   - Estrai `ngrok.exe` in una cartella (es: `C:\ngrok\`)
   - Oppure estrai direttamente in `e:\sito\holeme\`

3. **Esegui ngrok**:
   ```bash
   # Apri nuovo terminale PowerShell
   cd e:\sito\holeme
   .\ngrok.exe http 5173
   ```

4. **Copia URL HTTPS**:
   - Vedrai qualcosa come: `https://xxxx-xxxx-xxxx.ngrok-free.app`
   - Copia questo URL

5. **Apri su Mobile**:
   - Apri browser su smartphone
   - Vai all'URL HTTPS copiato
   - Accetta permessi camera
   - Inquadra il biglietto!

---

### Metodo 2: Installazione Globale (Opzionale)

Se vuoi installare ngrok globalmente:

1. Scarica da https://ngrok.com/download
2. Estrai in `C:\Program Files\ngrok\`
3. Aggiungi al PATH di sistema
4. Riavvia terminale
5. Esegui: `ngrok http 5173`

---

## 🎯 Test Veloce Senza ngrok (Opzionale)

Se vuoi provare prima senza ngrok:

1. **Smartphone sulla stessa WiFi**
2. **Apri browser mobile**
3. **Vai su**: `http://192.168.1.16:5173/`

⚠️ **Nota**: Potrebbe non funzionare se il browser richiede HTTPS per la camera.

---

## 📱 Cosa Testare

Una volta aperta l'app su mobile:

### 1. Permessi Camera ✅
- Accetta quando richiesto

### 2. Tracking AR 🎯
- Inquadra il biglietto da visita
- Tieni a 20-30cm di distanza
- Ambiente ben illuminato

### 3. Console Log (IMPORTANTE)
Per vedere i log su mobile:

**Chrome Android**:
1. PC: Chrome → Menu → More tools → Remote devices
2. Collega smartphone via USB
3. Abilita USB debugging su Android
4. Ispeziona la pagina

**Safari iOS**:
1. iPhone: Settings → Safari → Advanced → Web Inspector
2. Mac: Safari → Develop → [tuo iPhone]

**Cerca questi log**:
```
🎯 Tentativo estrazione audio track da Vapi...
✅ Metodo X: Track trovato...
🔊 Bridging Vapi audio → Simli
```

### 4. Interazione 🎤
- Premi bottone push-to-talk
- Parla (es: "Ciao, chi sei?")
- Avatar dovrebbe rispondere
- Verifica se le labbra si muovono

---

## 🐛 Troubleshooting

### Camera non si attiva
→ Usa ngrok per HTTPS

### Target non trovato
→ Illuminazione migliore, tieni biglietto fermo

### Audio non funziona
→ Verifica crediti Vapi/Simli su dashboard

### Lip-sync non sincronizza
→ Controlla console per log bridge audio
→ Se nessun metodo funziona, passiamo a Simli Agent integrato

---

## 📋 Prossimi Step

1. ⏳ Scarica ngrok
2. ⏳ Estrai in `e:\sito\holeme\`
3. ⏳ Esegui `.\ngrok.exe http 5173`
4. ⏳ Copia URL HTTPS
5. ⏳ Testa su mobile

**Fammi sapere quando hai scaricato ngrok!**
