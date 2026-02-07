# ⚡ Deploy Vercel - Configurazione Environment Variables

## 🎯 Setup Rapido

Il sito è già deployato su **holome.vercel.app** ✅

Ora dobbiamo solo configurare le variabili d'ambiente su Vercel.

---

## 📋 Step 1: Accedi a Vercel Dashboard

1. Vai su: **https://vercel.com**
2. Login con il tuo account
3. Seleziona il progetto **holome**

---

## 📋 Step 2: Configura Environment Variables

1. Nel progetto holome, vai su **Settings** (tab in alto)
2. Nel menu laterale, clicca **Environment Variables**
3. Aggiungi le seguenti variabili (una alla volta):

### Variabili da Aggiungere:

```
VITE_SIMLI_API_KEY
Valore: fumffco3zrjhvqre6lw8j
Environment: Production, Preview, Development (seleziona tutti)
```

```
VITE_SIMLI_FACE_ID
Valore: tmp9i8bbq7c
Environment: Production, Preview, Development (seleziona tutti)
```

```
VITE_VAPI_PUBLIC_KEY
Valore: e7adb915-23fa-4a6c-8aec-07f344fca135
Environment: Production, Preview, Development (seleziona tutti)
```

```
VITE_VAPI_ASSISTANT_ID
Valore: 45383127-39e0-45c7-a8fb-0441a679fe5e
Environment: Production, Preview, Development (seleziona tutti)
```

---

## 📋 Step 3: Redeploy

Dopo aver aggiunto tutte le variabili:

1. Vai su **Deployments** (tab in alto)
2. Trova l'ultimo deployment
3. Clicca sui 3 puntini (...) → **Redeploy**
4. Conferma il redeploy

Oppure fai un nuovo deploy dal terminale:

```bash
# Nella cartella del progetto
npm run build
vercel --prod
```

---

## 📋 Step 4: Test su Mobile

Una volta completato il redeploy (1-2 minuti):

1. **Apri su mobile**: https://holome.vercel.app
2. **Accetta permessi camera**
3. **Inquadra il biglietto da visita**
4. **Testa la conversazione**

---

## ✅ Checklist

- [ ] Accesso Vercel Dashboard
- [ ] Aggiunta 4 environment variables
- [ ] Redeploy completato
- [ ] Test su mobile

---

## 🎯 Cosa Testare

### 1. Camera & AR 📸
- Camera si attiva
- Biglietto riconosciuto
- Avatar appare sopra biglietto

### 2. Conversazione 🎤
- Push-to-talk funziona
- Parla → Avatar risponde
- Audio chiaro

### 3. Lip-Sync 👄 (CRITICO)
- Labbra si muovono in sincrono
- Se non funziona → Passiamo a Simli Agent integrato

---

## 🐛 Troubleshooting

### "Environment variables not found"
→ Verifica di aver fatto redeploy dopo averle aggiunte

### Camera non si attiva
→ Vercel usa HTTPS automaticamente, dovrebbe funzionare
→ Prova browser diverso (Chrome consigliato)

### Target non trovato
→ Illuminazione migliore
→ Tieni biglietto a 20-30cm
→ Biglietto fermo e ben visibile

### Audio non funziona
→ Verifica crediti Vapi/Simli su dashboard
→ Controlla console browser per errori

---

## 💡 Prossimi Step

**Opzione A**: Configuro io le env vars
- Dammi accesso al progetto Vercel
- Configuro tutto in 2 minuti

**Opzione B**: Le configuri tu
- Segui i passaggi sopra
- Fammi sapere quando hai fatto redeploy

**Cosa preferisci?**
