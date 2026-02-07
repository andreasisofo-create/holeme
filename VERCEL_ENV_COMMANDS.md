# 🚀 Configurazione Vercel - Comandi Manuali

## Variabili da Configurare

Esegui questi comandi uno alla volta nel terminale:

### 1. VITE_SIMLI_FACE_ID
```bash
vercel env add VITE_SIMLI_FACE_ID production
# Quando chiede il valore, inserisci: tmp9i8bbq7c
# Premi Y per aggiungere anche a Preview e Development
```

### 2. VITE_VAPI_PUBLIC_KEY
```bash
vercel env add VITE_VAPI_PUBLIC_KEY production
# Quando chiede il valore, inserisci: e7adb915-23fa-4a6c-8aec-07f344fca135
# Premi Y per aggiungere anche a Preview e Development
```

### 3. VITE_VAPI_ASSISTANT_ID
```bash
vercel env add VITE_VAPI_ASSISTANT_ID production
# Quando chiede il valore, inserisci: 45383127-39e0-45c7-a8fb-0441a679fe5e
# Premi Y per aggiungere anche a Preview e Development
```

---

## Deploy

Dopo aver configurato tutte le variabili:

```bash
npm run build
vercel --prod
```

---

## Alternativa: Dashboard Web

Se preferisci usare l'interfaccia web:

1. Vai su https://vercel.com/e-quipes-projects/holeme
2. Settings → Environment Variables
3. Aggiungi le 3 variabili sopra
4. Deployments → Redeploy ultimo deployment

---

## Test

Dopo il deploy:
1. Scansiona QR code sul biglietto
2. Si apre holome.vercel.app
3. Accetta permessi camera
4. Inquadra biglietto
5. Avatar appare!
