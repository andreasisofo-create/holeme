# Test delle Rotazioni Avatar

Prova queste rotazioni una alla volta nel file Avatar3D.jsx alla riga 156:

## Opzione 1: Nessuna rotazione (default del modello)
```jsx
<group ref={group} dispose={null} position={[0, -0.5, 0]} rotation={[0, 0, 0]} scale={[1.8, 1.8, 1.8]}>
```

## Opzione 2: Rotazione 90° su X (in piedi)
```jsx
<group ref={group} dispose={null} position={[0, -0.5, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1.8, 1.8, 1.8]}>
```

## Opzione 3: Rotazione -90° su X (in piedi, opposta)
```jsx
<group ref={group} dispose={null} position={[0, -0.5, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.8, 1.8, 1.8]}>
```

## Opzione 4: Rotazione 180° su Z (capovolto)
```jsx
<group ref={group} dispose={null} position={[0, -0.5, 0]} rotation={[0, 0, Math.PI]} scale={[1.8, 1.8, 1.8]}>
```

## Opzione 5: Combinata (90° X + 180° Z)
```jsx
<group ref={group} dispose={null} position={[0, -0.5, 0]} rotation={[Math.PI / 2, 0, Math.PI]} scale={[1.8, 1.8, 1.8]}>
```

## Come testare:
1. Apri il dev server locale: http://192.168.1.16:5173/
2. Oppure usa ngrok per testare su mobile
3. Cambia la rotazione nel codice
4. Ricarica la pagina (Ctrl+R o Cmd+R)
5. Inquadra il biglietto
6. Verifica se l'avatar è in piedi correttamente
