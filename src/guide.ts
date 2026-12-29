export const species = ['orso', 'castoro', 'scoiattolo', 'ape', 'pesce', 'rana'] as const
export type Species = (typeof species)[number]

export const landmarks = [
  'cascata',
  'grotta',
  'baita',
  'altopiano',
  'mulino',
  'fontana',
  'girasoli',
  'laguna',
] as const
export type Landmark = (typeof landmarks)[number]

export const beaNoteIds = ['oasi', 'castori', 'ingegnere', 'bionda', 'lanterna', 'ciukci'] as const
export type BeaNoteId = (typeof beaNoteIds)[number]

export type FocusId = Species | Landmark | BeaNoteId
export type Mood = 'mattina' | 'oro' | 'tramonto'

export const moodOrder: Mood[] = ['mattina', 'oro', 'tramonto']
export const moodLabels: Record<Mood, string> = {
  mattina: 'Mattina',
  oro: 'Ora d’oro',
  tramonto: 'Crepuscolo',
}

export const seasons = ['primavera', 'estate', 'autunno', 'inverno'] as const
export type Season = (typeof seasons)[number]
export const seasonOrder: Season[] = ['primavera', 'estate', 'autunno', 'inverno']
export const seasonLabels: Record<Season, string> = {
  primavera: 'Primavera',
  estate: 'Estate',
  autunno: 'Autunno',
  inverno: 'Inverno',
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
  grotta: {
    name: 'Grotta',
    title: 'Grotta dei cristalli',
    subtitle: 'Lontra e idro-xilofono',
    place: 'Parete della cascata',
    note: 'Dietro la cascata scintillano quarzi e ametiste: una lontra giocherellona scivola nel torrente mentre l’acqua suona un idro-xilofono di bambù.',
    pos: [-2.2, 1.35, -10.2],
    angle: 0.38,
    size: 4.2,
    pitch: 0.2,
  },
  baita: {
    name: 'Baita',
    title: 'La baita e l’orto',
    subtitle: 'Rifugio del guardiaparco',
    place: 'Colle del ciliegio',
    note: 'Oltre il ponte di legno si nasconde un orto con zucche, ciliegi in fiore, i due pulcini Leo e Bea, un piccolo pontile e il camino che fuma piano.',
    pos: [7.6, 2.25, -11.2],
    angle: -0.44,
    size: 5.4,
    pitch: 0.16,
  },
  altopiano: {
    name: 'Soffioni',
    title: 'Altopiano dei soffioni',
    subtitle: 'Coniglietti e teleferica',
    place: 'Prato alto ovest',
    note: 'Sopra la radura degli orsi due coniglietti saltellano tra soffici soffioni bianchi; la brezza spinge una teleferica carica di carote.',
    pos: [-8.7, 2.1, -7.1],
    angle: 0.95,
    size: 3.3,
    pitch: 0.46,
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
  girasoli: {
    name: 'Girasoli',
    title: 'Terrazza dei girasoli',
    subtitle: 'Riccio e coclea del miele',
    place: 'Colle dell’apiario',
    note: 'Tra girasoli alti e filari di lavanda passeggia un riccio curioso, mentre una vite d’acqua con ingranaggi a margherita solleva gocce di miele.',
    pos: [9.8, 1.95, -4.7],
    angle: -2.48,
    size: 3.3,
    pitch: 0.34,
  },
  laguna: {
    name: 'Laguna',
    title: 'Laguna delle tartarughe',
    subtitle: 'Tartaruga, martin pescatore e traghetto',
    place: 'Isolotto a valle',
    note: 'Sull’isolotto sabbioso una tartaruga prende il sole sotto lo sguardo del martin pescatore, mentre un traghetto di corteccia aziona la pista delle castagne.',
    pos: [-2.05, 0.72, 7.6],
    angle: 0.26,
    size: 4.8,
    pitch: 0.28,
  },
}

export const beaNotes: Record<
  BeaNoteId,
  {
    name: string
    title: string
    object: string
    place: string
    note: string
    pos: [number, number, number]
    angle: number
    size: number
    pitch: number
  }
> = {
  oasi: {
    name: 'Oasi di Selva',
    title: 'La magica oasi di Selva',
    object: 'Taccuino sul ponte',
    place: 'Il ponte di legno',
    note: '«Benvenuta nella magica oasi di Selva. Chiudi un attimo gli occhi, ascolta il torrente che scorre sotto il ponte e immagina che relax, Bea.»',
    pos: [2.25, 1.82, -5.88],
    angle: 0.22,
    size: 3.4,
    pitch: 0.22,
  },
  castori: {
    name: 'I castoretti',
    title: 'I castoretti della diga',
    object: 'Binocolo sulla riva',
    place: 'Diga dei castori',
    note: '«Guarda come lavorano sodo qui lungo il torrente: i castoretti mordono i legnetti come te! Sei un ciukci speciale.»',
    pos: [-5.8, 1.0, 2.75],
    angle: 0.45,
    size: 3.6,
    pitch: 0.2,
  },
  ingegnere: {
    name: 'L’ingegnere',
    title: 'L’ingegnere della valle',
    object: 'Progetti del mulino',
    place: 'Mulino delle mele',
    note: '«Ruote ad acqua, scivoli di mele, bambù e carrucole che girano a ritmo perfetto: sei il mio ingegnere gestionale preferito Bea, queste le hai fatte tu!»',
    pos: [-6.15, 1.15, -1.25],
    angle: 0.48,
    size: 3.6,
    pitch: 0.2,
  },
  bionda: {
    name: 'Oro e verde',
    title: 'Oro del sole e verde del bosco',
    object: 'Cappello di paglia',
    place: 'Terrazza dei girasoli',
    note: '«Tra questi girasoli illuminati dal sole e le foglie nuove del prato ci sono esattamente i tuoi colori: i tuoi capelli biondi come l’ora d’oro e i tuoi occhi verdi come la riserva in primavera.»',
    pos: [9.3, 2.05, -4.3],
    angle: -2.35,
    size: 3.1,
    pitch: 0.3,
  },
  lanterna: {
    name: 'La lanterna',
    title: 'La lanterna di Bea',
    object: 'Lanterna sul portico',
    place: 'Portico della baita',
    note: '«Immagina che relax, Bea: il camino acceso, il profumo del ciliegio in fiore e le lucciole sul fiume. Un piccolo rifugio tutto nostro, per quando vuoi staccare da tutto.»',
    pos: [5.55, 2.15, -10.8],
    angle: -0.32,
    size: 3.8,
    pitch: 0.18,
  },
  ciukci: {
    name: 'Ciukci speciale',
    title: 'Un ciukci speciale',
    object: 'Barattolo di stelle',
    place: 'Laguna delle tartarughe',
    note: '«Anche tra cristalli, coniglietti e tartarughe che si godono il sole, la cosa più bella di questo giardino resta sempre la stessa: sei un ciukci speciale, con gli occhi verdi più luminosi della valle.»',
    pos: [-1.4, 0.55, 7.65],
    angle: 0.25,
    size: 3.5,
    pitch: 0.24,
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
    title: 'Grotta dei cristalli e la lontra',
    caption: 'Quarzi e ametiste illuminano lo scivolo della lontra e l’idro-xilofono di bambù.',
    pos: [0.6, 3.6, -5.6],
    look: [-2.2, 1.35, -10.4],
  },
  {
    title: 'La baita e l’orto sul colle',
    caption: 'Dietro il ponte fuma il camino tra ciliegi in fiore, zucche e i due pulcini Leo e Bea sul prato.',
    pos: [2.5, 4.4, -6.1],
    look: [7.8, 2.35, -11.3],
  },
  {
    title: 'La terrazza dei girasoli e il riccio',
    caption: 'Girasoli dorati, lavanda e la coclea del miele accompagnano i passi del riccio.',
    pos: [5.4, 4.3, -1.8],
    look: [9.5, 2.1, -4.9],
  },
  {
    title: 'Fontana di bambù e carrucola',
    caption: 'Secchielli di liana, girandole di foglie e bambù danzano al ritmo del ruscello est.',
    pos: [-0.2, 4.1, 0.2],
    look: [4.2, 1.65, -3.1],
  },
  {
    title: 'Altopiano dei soffioni e i coniglietti',
    caption: 'Tra soffici soffioni bianchi la brezza spinge la teleferica delle carote.',
    pos: [-3.8, 5.2, -3.4],
    look: [-8.8, 2.4, -7.2],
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
    title: 'La laguna delle tartarughe',
    caption: 'Sull’isolotto sabbioso il traghetto di corteccia libera castagne sotto il martin pescatore.',
    pos: [1.6, 3.1, 11.4],
    look: [-1.9, 0.8, 7.6],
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
