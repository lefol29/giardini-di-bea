# Giardini di Bea

Una piccola riserva naturale da esplorare con il dito o il mouse. Il paesaggio e gli animali sono modelli low-poly costruiti in TypeScript. La scena usa React, React Three Fiber e Three.js con Vite.

## Avvio

Con Node.js 22.12 o successivo e npm, nella cartella del progetto esegui

```sh
npm ci
npm run dev
```

Per controllare la versione da pubblicare usa

```sh
npm run build
npm run preview
```

La cartella `dist/` contiene il sito statico. Per pubblicarlo, copia il suo contenuto su un hosting HTTP o HTTPS. Le risorse usano percorsi relativi. Aprire direttamente il file HTML dal disco può impedire il caricamento dei moduli JavaScript.

Non servono Firebase, credenziali, chiavi o variabili di ambiente. I font, l’audio e le immagini sono locali. I sei avvistamenti vengono conservati in `localStorage` con la chiave `giardini-di-bea:avvistamenti`. Se il browser impedisce la scrittura, restano disponibili per la visita in corso.

## Esplorazione

- Trascina il paesaggio per cambiare inquadratura. Usa due dita o la rotellina per ingrandire. Seleziona Riserva per tornare alla vista iniziale.
- Tocca un animale o il suo ritratto per osservarlo da vicino. Con le frecce della tastiera passi da un animale all’altro. Esc chiude il diario o la scheda.
- Il libro apre il diario. Il pulsante audio attiva i suoni del bosco, disattivati all’avvio.
- Con la preferenza di sistema per il movimento ridotto la scena si aggiorna su richiesta. Senza WebGL 2 sono disponibili il panorama illustrato, le schede, l’audio e il diario. La rotazione e lo zoom libero richiedono WebGL 2.

## Dove intervenire

| File | Contenuto |
| --- | --- |
| `src/guide.ts` | Specie e testi delle schede |
| `src/main.tsx`, `src/styles.css` | Barra, diario, schede e comandi |
| `src/Reserve.tsx` | Camera, gesti, zoom e aree toccabili |
| `src/scene/animals.ts` | Geometrie dei personaggi |
| `src/scene/world.ts` | Posizioni nelle due composizioni e animazioni |
| `src/scene/landscape.ts` | Terreno, alberi, ponte, fiori e baita |
| `src/scene/atmosphere.ts` | Acqua, polline, nuvole e montagne |
| `src/scene/cache.ts` | Riutilizzo del paesaggio e sfocatura di profondità |
| `src/Poster.tsx` | Anteprima immediata e modalità senza WebGL |

Dopo una modifica alla geometria statica del terreno esegui `npm run light` per rigenerare `public/luce.bin` e poi `npm run build`. La mappa della luce è già inclusa. Per aggiornare le icone puoi aprire `/scripts/portraits.html` sul server di sviluppo e salvare i ritratti generati in `public/portraits/`. Le due immagini WebP di anteprima sono catture della stessa scena senza interfaccia. Aggiornale se cambia la composizione.

## Verifiche

`npm test` compila il progetto e usa Playwright per controllare le due modalità grafiche, i tocchi, i comandi audio, le sei schede, il diario dopo il ricaricamento e la barra di navigazione a diverse dimensioni. Il test usa Chromium di sistema se presente in `/usr/bin/chromium`. Altrimenti esegui `npx playwright install chromium` una volta o indica il percorso del browser con `CHROMIUM`.

Le licenze dei caratteri e delle librerie sono in `public/crediti.txt`. Il suono ambientale è stato generato con Sound e montato in un ciclo di 34 secondi.

## Firebase Hosting & Deploy

- **Progetto Firebase:** `giardino-bea`
- **URL live:** https://giardino-bea.web.app (alternativo: https://giardino-bea.firebaseapp.com)
- **Deploy manuale via CLI:**

```sh
npx -y firebase-tools@latest deploy --only hosting --project giardino-bea
```

- **Deploy automatico (GitHub Actions):** il workflow `.github/workflows/firebase-hosting.yml` compila con Node.js 22 (`npm ci && npm run build`) a ogni push su `main` e pubblica automaticamente su Firebase Hosting utilizzando il secret `FIREBASE_SERVICE_ACCOUNT_GIARDINO_BEA`.
