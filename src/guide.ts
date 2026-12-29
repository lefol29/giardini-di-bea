export const species = ['orso', 'castoro', 'scoiattolo', 'ape', 'pesce', 'rana'] as const
export type Species = (typeof species)[number]

export const landmarks = ['cascata', 'baita', 'mulino', 'fontana'] as const
export type Landmark = (typeof landmarks)[number]

export type FocusId = Species | Landmark
export type Mood = 'mattina' | 'oro' | 'tramonto'

export const moodOrder: Mood[] = ['mattina', 'oro', 'tramonto']
export const moodLabels: Record<Mood, string> = {
  mattina: 'Mattina',
  oro: 'Ora d’oro',
  tramonto: 'Crepuscolo',
}

export const guide: Record<
  Species,
  { name: string; title: string; latin: string; place: string; note: string }
> = {
  orso: {
    name: 'Orso',
    title: 'Orso bruno',
    latin: 'Ursus arctos',
    place: 'La radura',
    note: 'Prima dell’inverno fa scorta di energia mangiando bacche, frutti e semi. In tana può passare mesi senza mangiare.',
  },
  castoro: {
    name: 'Castoro',
    title: 'Castoro europeo',
    latin: 'Castor fiber',
    place: 'Il torrente',
    note: 'Quando sente un pericolo, batte la coda piatta sull’acqua. Lo schiocco avverte tutta la famiglia.',
  },
  scoiattolo: {
    name: 'Scoiattolo',
    title: 'Scoiattolo rosso',
    latin: 'Sciurus vulgaris',
    place: 'Il sottobosco',
    note: 'Nasconde semi e nocciole in tanti piccoli depositi. I semi che dimentica possono diventare nuovi alberi.',
  },
  ape: {
    name: 'Ape',
    title: 'Ape mellifera',
    latin: 'Apis mellifera',
    place: 'Il prato fiorito',
    note: 'Al ritorno all’alveare danza a forma di otto. Con la direzione e la durata dei movimenti indica alle compagne dove trovare i fiori.',
  },
  pesce: {
    name: 'Pesce',
    title: 'Pesce rosso',
    latin: 'Carassius auratus',
    place: 'Il laghetto',
    note: 'Lungo i fianchi ha una fila di piccoli sensori. Questa linea laterale gli permette di sentire le vibrazioni nell’acqua.',
  },
  rana: {
    name: 'Rana',
    title: 'Rana verde',
    latin: 'Pelophylax sp.',
    place: 'Le ninfee',
    note: 'Gli occhi in alto sulla testa le permettono di osservare le rive restando quasi tutta nascosta sott’acqua.',
  },
}

export const landmarkGuide: Record<
  Landmark,
  {
    name: string
    title: string
    subtitle: string
    place: string
    note: string
    pos: [number, number, number]
    angle: number
    size: number
    pitch: number
  }
> = {
  cascata: {
    name: 'Cascata',
    title: 'La grande cascata',
    subtitle: 'Sorgente alpina',
    place: 'Valle alta',
    note: 'L’acqua fresca scende dalle rocce muschiose, alimenta il torrente principale e sospinge la barchetta di foglie sotto il ponte.',
    pos: [0.25, 2.1, -11.2],
    angle: 0.14,
    size: 7.4,
    pitch: 0.12,
  },
  baita: {
    name: 'Baita',
    title: 'La baita e l’orto',
    subtitle: 'Rifugio del guardiaparco',
    place: 'Colle del ciliegio',
    note: 'Oltre il ponte di legno si nasconde un orto con zucche, ciliegi in fiore, un piccolo pontile e il camino che fuma piano.',
    pos: [7.6, 2.25, -11.2],
    angle: -0.44,
    size: 5.4,
    pitch: 0.16,
  },
  mulino: {
    name: 'Ruota mele',
    title: 'Il mulino delle mele',
    subtitle: 'Ingranaggio d’acqua',
    place: 'Ruscello ovest',
    note: 'La corrente del ruscello fa girare la ruota in legno; una leva libera mele mature sullo scivolo fino al bilanciere di foglie.',
    pos: [-6.7, 1.35, -0.75],
    angle: 0.42,
    size: 5.1,
    pitch: 0.18,
  },
  fontana: {
    name: 'Bambù',
    title: 'Fontana e carrucola',
    subtitle: 'Giochi d’acqua',
    place: 'Ruscello est',
    note: 'Un tubo di bambù si riempie e aziona la girandola di foglie e la campanella, mentre una carrucola di liane solleva ghiande e acqua.',
    pos: [4.15, 1.55, -3.1],
    angle: -0.45,
    size: 5.6,
    pitch: 0.19,
  },
}

export interface JourneyChapter {
  title: string
  caption: string
  pos: [number, number, number]
  look: [number, number, number]
}

export const journeyChapters: JourneyChapter[] = [
  {
    title: 'Le vette e la cascata',
    caption: 'L’acqua limpida scende dalle rocce alpine e risveglia tutta la valle.',
    pos: [0.4, 9.8, 1.5],
    look: [0.25, 2.7, -13.6],
  },
  {
    title: 'La baita e l’orto sul colle',
    caption: 'Dietro il ponte fuma il camino tra ciliegi in fiore, zucche e un piccolo pontile.',
    pos: [2.5, 4.4, -6.1],
    look: [7.8, 2.35, -11.3],
  },
  {
    title: 'Fontana di bambù e carrucola',
    caption: 'Secchielli di liana, girandole di foglie e bambù danzano al ritmo del ruscello est.',
    pos: [-0.2, 4.1, 0.2],
    look: [4.2, 1.65, -3.1],
  },
  {
    title: 'Orsi e mulino delle mele',
    caption: 'Mamma orsa e il cucciolo passeggiano tra bacche, frutteti e la ruota idraulica.',
    pos: [-1.8, 4.3, 3.4],
    look: [-7.0, 1.6, -2.3],
  },
  {
    title: 'La diga dei castori',
    caption: 'I due castori pattugliano le rive vicino al ruscello di montagna e alla loro tana.',
    pos: [0.2, 3.1, 7.6],
    look: [-4.4, 0.65, 2.1],
  },
  {
    title: 'Il laghetto e la barchetta di foglie',
    caption: 'Trote e pesci dorati guizzano lungo la corrente mentre una foglia-veliero passa sotto il ponte.',
    pos: [0.5, 3.0, 10.6],
    look: [0.2, 0.85, -2.2],
  },
  {
    title: 'Le ninfee delle rane',
    caption: 'Rane e libellule si riposano tra ninfee galleggianti e fiori di loto rosa.',
    pos: [5.8, 3.2, 9.2],
    look: [2.6, 0.45, 4.2],
  },
  {
    title: 'Scoiattoli, farfalle e api',
    caption: 'Scoiattoli, farfalle e api chiudono il respiro luminoso dei Giardini di Bea.',
    pos: [2.4, 5.5, 6.8],
    look: [6.8, 2.3, -1.6],
  },
]
