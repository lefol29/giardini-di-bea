export type HabitatId =
  | 'panoramica'
  | 'castori'
  | 'api'
  | 'scoiattoli'
  | 'orsi'
  | 'pesci'
  | 'rane';

export type TimeOfDay = 'mattina' | 'pomeriggio' | 'tramonto';

export interface HabitatInfo {
  id: HabitatId;
  label: string;
  zoneTitle: string;
  scientificName?: string;
  habitatTag: string;
  description: string;
  funFact: string;
  accent: string;
  cameraPos: [number, number, number];
  mobileCameraPos: [number, number, number];
  cameraTarget: [number, number, number];
  markerPos?: [number, number, number];
}

export const HABITATS: HabitatInfo[] = [
  {
    id: 'panoramica',
    label: 'Riserva',
    zoneTitle: 'Giardini di Bea',
    habitatTag: 'Panoramica completa',
    description:
      'Esplora la riserva naturale ruotando l’isola o seleziona un animale dalla barra in basso per osservarlo da vicino.',
    funFact: 'Tocca direttamente qualsiasi animale nel bosco o nello stagno per salutarlo!',
    accent: '#2f6f4e',
    cameraPos: [13.2, 10.8, 15.2],
    mobileCameraPos: [16.8, 13.8, 19.2],
    cameraTarget: [0.3, 0.4, 0.2],
  },
  {
    id: 'castori',
    label: 'Castori',
    zoneTitle: 'La Diga dei Castori',
    scientificName: 'Castor fiber',
    habitatTag: 'Torrente & Diga',
    description:
      'Piccoli ingegneri del bosco: intrecciano rami e tronchi nel torrente per creare pozze tranquille che arricchiscono tutta la valle.',
    funFact: 'I denti dei castori crescono per tutta la vita e diventano più affilati rosicchiando il legno.',
    accent: '#9c5a32',
    cameraPos: [-6.4, 2.35, 4.3],
    mobileCameraPos: [-7.4, 2.75, 5.2],
    cameraTarget: [-3.0, 0.45, 1.35],
    markerPos: [-3.0, 1.65, 1.35],
  },
  {
    id: 'api',
    label: 'Api',
    zoneTitle: 'Il Prato delle Api',
    scientificName: 'Apis mellifera',
    habitatTag: 'Prato Fiorito',
    description:
      'Danzano di fiore in fiore tra margherite, lavanda e girasoli, impollinando i prati dei Giardini di Bea con instancabile dolcezza.',
    funFact: 'Per indicare dove sono i fiori migliori, le api eseguono una vera “danza dell’addome” nell’alveare.',
    accent: '#d4941a',
    cameraPos: [8.8, 2.55, 3.7],
    mobileCameraPos: [9.8, 2.95, 4.5],
    cameraTarget: [5.6, 1.3, 0.7],
    markerPos: [5.6, 2.65, 0.7],
  },
  {
    id: 'scoiattoli',
    label: 'Scoiattoli',
    zoneTitle: 'La Quercia degli Scoiattoli',
    scientificName: 'Sciurus vulgaris',
    habitatTag: 'Bosco di Querce',
    description:
      'Agili equilibristi dalla coda soffice, raccolgono ghiande tra il muschio e saltano svelti sui tronchi caduti vicino alla grande quercia.',
    funFact: 'Molte querce della riserva nascono proprio dalle ghiande che gli scoiattoli nascondono e dimenticano!',
    accent: '#c85d28',
    cameraPos: [7.9, 2.85, -0.35],
    mobileCameraPos: [8.9, 3.25, 0.4],
    cameraTarget: [4.45, 1.35, -3.2],
    markerPos: [4.45, 2.6, -3.2],
  },
  {
    id: 'orsi',
    label: 'Orsi',
    zoneTitle: 'La Radura degli Orsi',
    scientificName: 'Ursus arctos',
    habitatTag: 'Cascata & Radura',
    description:
      'Mamma orsa e il suo cucciolo riposano vicino ai cespugli di frutti di bosco, ascoltando il suono fresco della piccola cascata.',
    funFact: 'Nonostante la stazza, gli orsi bruni amano soprattutto bacche, miele, radici e lunghi pisolini al sole.',
    accent: '#7a4b2c',
    cameraPos: [0.35, 2.85, -0.95],
    mobileCameraPos: [1.15, 3.25, -0.05],
    cameraTarget: [-2.15, 1.15, -4.35],
    markerPos: [-2.15, 2.65, -4.35],
  },
  {
    id: 'pesci',
    label: 'Pesci',
    zoneTitle: 'Il Torrente dei Pesci',
    scientificName: 'Salmo trutta & Koi',
    habitatTag: 'Acque Cristalline',
    description:
      'Nell’acqua limpida sotto il ponticello di legno, pesci dorati e trote di ruscello nuotano in cerchio tra ciottoli levigati e alghe leggere.',
    funFact: 'Nelle giornate di sole più calme, uno dei pesci più vivaci spicca piccoli salti scintillanti fuori dall’acqua.',
    accent: '#1f8a9c',
    cameraPos: [3.65, 2.65, 4.45],
    mobileCameraPos: [4.45, 3.25, 5.4],
    cameraTarget: [0.65, 0.05, 1.35],
    markerPos: [0.65, 1.3, 1.35],
  },
  {
    id: 'rane',
    label: 'Rane',
    zoneTitle: 'Lo Stagno delle Rane',
    scientificName: 'Hyla intermedia',
    habitatTag: 'Ninfee & Canneto',
    description:
      'Comodamente appollaiate sulle foglie di ninfea tra fiori di loto rosa e giunchi, le rane verdi intonano il coro più allegro della riserva.',
    funFact: 'Le raganelle usano piccoli cuscinetti adesivi sulle dita per aggrapparsi con facilità a foglie e steli bagnati.',
    accent: '#3e8e41',
    cameraPos: [5.55, 2.05, 6.85],
    mobileCameraPos: [6.85, 2.7, 8.35],
    cameraTarget: [2.25, 0.22, 3.7],
    markerPos: [2.25, 1.35, 3.7],
  },
];

export const HABITAT_MAP: Record<HabitatId, HabitatInfo> = HABITATS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<HabitatId, HabitatInfo>,
);

export interface AtmospherePreset {
  id: TimeOfDay;
  label: string;
  skyTop: string;
  skyBottom: string;
  fogColor: string;
  sunColor: string;
  sunIntensity: number;
  sunPosition: [number, number, number];
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  ambientIntensity: number;
  waterColor: string;
  fireflies: boolean;
}

export const ATMOSPHERE_PRESETS: Record<TimeOfDay, AtmospherePreset> = {
  mattina: {
    id: 'mattina',
    label: 'Mattina',
    skyTop: '#7ec8e3',
    skyBottom: '#f2f7e8',
    fogColor: '#e4f1e8',
    sunColor: '#fff6dc',
    sunIntensity: 2.35,
    sunPosition: [14, 18, 10],
    hemiSky: '#bce6ff',
    hemiGround: '#598249',
    hemiIntensity: 1.05,
    ambientIntensity: 0.35,
    waterColor: '#48c2c7',
    fireflies: false,
  },
  pomeriggio: {
    id: 'pomeriggio',
    label: 'Ora d’oro',
    skyTop: '#78b0d9',
    skyBottom: '#fce4b8',
    fogColor: '#f7e5c6',
    sunColor: '#ffd48a',
    sunIntensity: 2.55,
    sunPosition: [-15, 11, 12],
    hemiSky: '#ffe3b3',
    hemiGround: '#63783b',
    hemiIntensity: 0.95,
    ambientIntensity: 0.32,
    waterColor: '#3eb5bd',
    fireflies: true,
  },
  tramonto: {
    id: 'tramonto',
    label: 'Crepuscolo',
    skyTop: '#2c4268',
    skyBottom: '#e59a7a',
    fogColor: '#566482',
    sunColor: '#ff9d6c',
    sunIntensity: 1.45,
    sunPosition: [-18, 6.5, -8],
    hemiSky: '#7d8fc4',
    hemiGround: '#2f4538',
    hemiIntensity: 0.72,
    ambientIntensity: 0.28,
    waterColor: '#2c7e96',
    fireflies: true,
  },
};
