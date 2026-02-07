# DIAGNOSI PROBLEMA AVATAR

## Problema Attuale (dalla foto):
1. Avatar CAPOVOLTO (testa in basso)
2. Avatar tutto CIANO (non colori naturali)
3. Raggio di luce troppo grande

## Possibili Cause:

### Causa 1: Il modello GLB è già ciano
Il file `demo-avatar.glb` potrebbe avere materiali già colorati di ciano.
**Soluzione**: Usare un modello diverso con colori naturali.

### Causa 2: Shader ancora attivo (cache)
Anche se commentato, Zappar potrebbe avere la cache.
**Soluzione**: Cambiare nome file o forzare reload.

### Causa 3: Rotazione sbagliata
Il modello ha un orientamento particolare.
**Soluzione**: Provare diverse rotazioni.

## Rotazioni da Testare:

```jsx
// OPZIONE 1: Rotazione 180° su X (attuale)
rotation={[Math.PI, 0, 0]}

// OPZIONE 2: Rotazione -90° su X
rotation={[-Math.PI / 2, 0, 0]}

// OPZIONE 3: Rotazione 90° su X  
rotation={[Math.PI / 2, 0, 0]}

// OPZIONE 4: Nessuna rotazione
rotation={[0, 0, 0]}

// OPZIONE 5: Rotazione 180° su Y
rotation={[0, Math.PI, 0]}
```

## PROSSIMI PASSI:

1. ✅ Shader disabilitato
2. ✅ Raggio di luce rimosso
3. 🔄 Testare rotazione `[Math.PI, 0, 0]`
4. ⏭️ Se ancora ciano → cambiare modello avatar
5. ⏭️ Se rotazione sbagliata → provare altre rotazioni
