# Giardini di Bea

Riserva naturale 3D low-poly interattiva pensata per mobile e desktop, realizzata con **React**, **TypeScript**, **Three.js / React Three Fiber** e **Vite**.

## Habitat inclusi

- **La Diga dei Castori** (`src/scene/animals/BeaversHabitat.tsx`) — diga in tronchi, tana sul torrente e due castori animati.
- **Il Prato delle Api** (`src/scene/animals/BeesHabitat.tsx`) — prato fiorito, alveare dorato, arnia in legno e sciame di api.
- **La Quercia degli Scoiattoli** (`src/scene/animals/SquirrelsHabitat.tsx`) — grande quercia, tronco muschiato, ghiande e scoiattoli.
- **La Radura degli Orsi** (`src/scene/animals/BearsHabitat.tsx`) — mamma orsa, cucciolo, cespugli di frutti di bosco e cascata.
- **Il Torrente dei Pesci** (`src/scene/animals/FishHabitat.tsx`) — stagno cristallino con koi e trote che nuotano e saltano.
- **Lo Stagno delle Rane** (`src/scene/animals/FrogsHabitat.tsx`) — ninfee, fiori di loto rosa, canneto e tre rane verdi.

## Avvio in locale

```bash
bun install
bun run dev
```

## Build e server di produzione

```bash
bun run build
npm start
```

## Firebase Hosting & Deploy

- **Progetto Firebase:** `giardino-bea`
- **URL live:** `https://giardino-bea.web.app` (alternativo: `https://giardino-bea.firebaseapp.com`)
- **Configurazione SDK:** `src/firebase.ts` (Analytics inizializzato solo lato browser se supportato)
- **Deploy manuale via CLI:**

```bash
npx -y firebase-tools@latest deploy --only hosting --project giardino-bea
```

- **Deploy automatico (GitHub Actions):** il workflow `.github/workflows/firebase-hosting.yml` compila a ogni push su `main` e pubblica automaticamente su Firebase Hosting quando è presente il secret di repository `FIREBASE_SERVICE_ACCOUNT_GIARDINO_BEA`.

Il progetto include sia `firebase.json` (per Firebase Hosting da `dist/` con header di cache CDN) sia `server.js` (per eventuali deploy su Google Cloud Run).
