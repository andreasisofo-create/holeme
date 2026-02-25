# ZapWorks - Setup & Risorse

Per attivare l'esperienza Universal AR su ZapWorks senza watermark e configurare il tracking.

## 1. URL dell'Esperienza (WebAR)
Questa è la URL dove è ospitata l'applicazione AR aggiornata con l'Effetto Ologramma.

**Link Produzione:**
https://holome-hfqsmxklf-e-quipes-projects.vercel.app

> **Nota:** Per rimuovere il watermark "TRIAL" di Zappar, devi registrare questo dominio (o il dominio personalizzato finale) nel tuo progetto su [ZapWorks](https://zap.works).

## 2. File Target (.zpt)
Il file di training dell'immagine che l'app riconosce.

- **Nome file:** `biglietto_visita.zpt`
- **Posizione nel progetto:** `public/biglietto_visita.zpt`

**Se devi caricarlo su ZapWorks:**
1. Vai su ZapWorks > Universal AR > Image Tracking.
2. Carica questo file `.zpt` se richiesto per generare codici o gestire analytics.
3. Se usi solo il tracking locale (come fatto nel codice attuale), il file è già integrato nell'app.

## 3. QR Code / ZapCode
Per lanciare l'esperienza, l'utente scansiona un QR Code che punta all'URL sopra.
- Genera un QR Code standard che punta a: `https://holome-hfqsmxklf-e-quipes-projects.vercel.app`
- Stampa questo QR Code sul retro del biglietto da visita (o dove preferisci).

## 4. Licenza
Assicurati che il dominio Vercel sia autorizzato nel pannello ZapWorks sotto "Licensing" o "Distribution" per evitare blocchi.
