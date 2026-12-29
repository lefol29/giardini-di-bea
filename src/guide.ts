export const species = ['orso', 'castoro', 'scoiattolo', 'ape', 'pesce', 'rana'] as const
export type Species = (typeof species)[number]

export const extraSpecies = [
  'lontra',
  'coniglio',
  'tartaruga',
  'martin',
  'riccio',
  'pulcini',
  'cavalli',
  'gatti',
  'eagle',
] as const
export type ExtraSpecies = (typeof extraSpecies)[number]

export const allAnimals = [...species, ...extraSpecies] as const
export type AnimalId = (typeof allAnimals)[number]

export const zones = [
  'baita',
  'cascata',
  'ponte_nord',
  'ponte_sud',
  'mulino',
  'fontana',
  'teleferica',
  'traghetto',
] as const
export type ZoneId = (typeof zones)[number]

export const habitats = [
  'grotta',
  'altopiano',
  'girasoli',
  'laguna',
  'radura',
  'torrente',
] as const
export type HabitatId = (typeof habitats)[number]

export const beaNoteIds = ['oasi', 'castori', 'ingegnere', 'bionda', 'lanterna', 'ciukci'] as const
export type BeaNoteId = (typeof beaNoteIds)[number]

export type FocusId = Species | ExtraSpecies | ZoneId | HabitatId | BeaNoteId
export type Mood = 'mattina' | 'oro' | 'tramonto'
export type DockTheme = 'animali' | 'zone' | 'habitat'

export const dockThemeOrder: DockTheme[] = ['animali', 'zone', 'habitat']
export const dockThemeLabels: Record<DockTheme, string> = {
  animali: 'Animali',
  zone: 'Zone',
  habitat: 'Habitat',
}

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
  { name: string; title: string; latin: string; place: string; note: string; food: string; foodAction: string }
> = {
  orso: {
    name: 'Orso',
    title: 'Orso bruno',
    latin: 'Ursus arctos',
    place: 'La radura ovest',
    note: 'Prima dell’inverno fa scorta di energia mangiando bacche, frutti e semi. In tana può passare mesi senza mangiare.',
    food: 'Bacche e miele',
    foodAction: 'Dai le bacche',
  },
  castoro: {
    name: 'Castoro',
    title: 'Castoro europeo',
    latin: 'Castor fiber',
    place: 'La diga ovest',
    note: 'Quando sente un pericolo, batte la coda piatta sull’acqua. Lo schiocco avverte tutta la famiglia.',
    food: 'Legnetto di betulla',
    foodAction: 'Dai un legnetto',
  },
  scoiattolo: {
    name: 'Scoiattolo',
    title: 'Scoiattolo rosso',
    latin: 'Sciurus vulgaris',
    place: 'Il sottobosco est',
    note: 'Nasconde semi e nocciole in tanti piccoli depositi. I semi che dimentica possono diventare nuovi alberi.',
    food: 'Ghianda croccante',
    foodAction: 'Dai una ghianda',
  },
  ape: {
    name: 'Ape',
    title: 'Ape mellifera',
    latin: 'Apis mellifera',
    place: 'L’apiario sul prato',
    note: 'Al ritorno all’alveare danza a forma di otto. Con la direzione e la durata dei movimenti indica alle compagne dove trovare i fiori.',
    food: 'Fiore di nettare',
    foodAction: 'Offri un fiore',
  },
  pesce: {
    name: 'Pesce',
    title: 'Pesce rosso',
    latin: 'Carassius auratus',
    place: 'Il torrente',
    note: 'Lungo i fianchi ha una fila di piccoli sensori. Questa linea laterale gli permette di sentire le vibrazioni nell’acqua.',
    food: 'Briciole dorate',
    foodAction: 'Lancia le briciole',
  },
  rana: {
    name: 'Rana',
    title: 'Rana verde',
    latin: 'Pelophylax sp.',
    place: 'Le ninfee',
    note: 'Gli occhi in alto sulla testa le permettono di osservare le rive restando quasi tutta nascosta sott’acqua.',
    food: 'Spuntino di stagno',
    foodAction: 'Offri lo spuntino',
  },
}

export const extraGuide: Record<
  ExtraSpecies,
  {
    name: string
    title: string
    latin: string
    place: string
    note: string
    food: string
    foodAction: string
    angle: number
    size: number
    pitch: number
    center: number
  }
> = {
  lontra: {
    name: 'Lontra',
    title: 'Lontra di torrente',
    latin: 'Lutra lutra',
    place: 'Grotta dei cristalli',
    note: 'Gioca a scivolare dalle rocce umide fino alla pozza sotto la cascata, nuotando agile a pelo d’acqua.',
    food: 'Pesciolino fresco',
    foodAction: 'Dai un pesciolino',
    angle: 0.35,
    size: 4.1,
    pitch: 0.22,
    center: 0.55,
  },
  coniglio: {
    name: 'Coniglietti',
    title: 'Coniglietti selvatici',
    latin: 'Oryctolagus cuniculus',
    place: 'Altopiano dei soffioni',
    note: 'Due coniglietti curiosi saltellano tra i soffioni bianchi e osservano la teleferica carica di carote.',
    food: 'Carota croccante',
    foodAction: 'Dai una carota',
    angle: 0.85,
    size: 3.4,
    pitch: 0.28,
    center: 0.55,
  },
  tartaruga: {
    name: 'Tartaruga',
    title: 'Tartaruga palustre',
    latin: 'Emys orbicularis',
    place: 'Laguna delle tartarughe',
    note: 'Si scalda al sole sulla sabbia chiara dell’isolotto mentre il traghetto di corteccia trasporta castagne.',
    food: 'Fragolina matura',
    foodAction: 'Dai una fragola',
    angle: 0.26,
    size: 3.5,
    pitch: 0.26,
    center: 0.35,
  },
  martin: {
    name: 'Martin',
    title: 'Martin pescatore',
    latin: 'Alcedo atthis',
    place: 'Ramo sulla laguna',
    note: 'Un lampo turchese e arancione: osserva immobile la superficie del fiume prima di tuffarsi come una freccia.',
    food: 'Pesciolino d’argento',
    foodAction: 'Dai un pesciolino',
    angle: -0.52,
    size: 3.1,
    pitch: 0.16,
    center: 0.45,
  },
  riccio: {
    name: 'Riccio',
    title: 'Riccio europeo',
    latin: 'Erinaceus europaeus',
    place: 'Terrazza dei girasoli',
    note: 'Pascola tranquillo tra lavanda e girasoli altissimi, fiutando petali e gocce dorate vicino alla coclea del miele.',
    food: 'Mela rossa',
    foodAction: 'Dai una mela',
    angle: -1.18,
    size: 3.3,
    pitch: 0.24,
    center: 0.4,
  },
  pulcini: {
    name: 'Leo & Bea',
    title: 'Leo e Bea',
    latin: 'Pulcino nero e pulcino biondo',
    place: 'Davanti alla baita',
    note: 'Leo sul prato e Bea sulla pietra del sentiero: fanno mini-saltelli, cinguettano al tocco e custodiscono l’ingresso della baita.',
    food: 'Semini dorati',
    foodAction: 'Dai i semini',
    angle: -0.35,
    size: 3.6,
    pitch: 0.16,
    center: 0.45,
  },
  cavalli: {
    name: 'Cavalli',
    title: 'Cavalli bianchi',
    latin: 'Equus ferus caballus',
    place: 'Pascolo del ciliegio',
    note: 'Due eleganti cavalli bianchi pascolano liberi sul prato soleggiato tra il ciliegio e i girasoli, agitando le lunghe criniere al vento.',
    food: 'Mela e zollette',
    foodAction: 'Dai una mela',
    angle: -0.16,
    size: 5.1,
    pitch: 0.16,
    center: 0.95,
  },
  gatti: {
    name: 'Gigio & Loki',
    title: 'Gigio e Loki',
    latin: 'Gatto tuxedo e occhi azzurri',
    place: 'Prato della baita',
    note: 'Gigio, bianco e nero con i guantini candidi, e Loki, morbido tigrato chiaro dagli occhi azzurrissimi, si rilassano insieme sull’erba davanti alla baita.',
    food: 'Pesciolino croccante',
    foodAction: 'Dai un pesciolino',
    angle: -0.42,
    size: 3.8,
    pitch: 0.18,
    center: 0.48,
  },
  eagle: {
    name: 'Eagle',
    title: 'Eagle',
    latin: 'Guardiano del tetto',
    place: 'Sopra alla baita',
    note: 'Appollaiato sul colmo rosso della baita con la sua inconfondibile smorfia socchiusa: da lassù controlla ogni sentiero, ponte e animale della valle.',
    food: 'Salmone reale',
    foodAction: 'Offri il salmone',
    angle: -0.22,
    size: 3.4,
    pitch: 0.08,
    center: 0.48,
  },
}

export interface PlaceInfo {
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

export const zoneGuide: Record<ZoneId, PlaceInfo> = {
  baita: {
    name: 'Baita',
    title: 'La baita e l’orto',
    subtitle: 'Rifugio del guardiaparco',
    place: 'Colle del ciliegio',
    note: 'Oltre il ponte nord si apre l’orto con zucche e ciliegio: davanti alla porta Leo e Bea, sul prato Gigio e Loki, e sopra il tetto Eagle vigila con la sua smorfia.',
    pos: [12.6, 3.35, -15.6],
    angle: -0.28,
    size: 9.2,
    pitch: 0.14,
  },
  cascata: {
    name: 'Cascata',
    title: 'La grande cascata',
    subtitle: 'Sorgente alpina',
    place: 'Testata della valle',
    note: 'L’acqua fresca precipita dalle rocce muschiose a nord, forma la pozza della lontra e attraversa tutta la valle sotto i due ponti ad arco.',
    pos: [0.4, 2.5, -20.8],
    angle: 0.14,
    size: 8.6,
    pitch: 0.12,
  },
  ponte_nord: {
    name: 'Ponte Nord',
    title: 'Il ponte nord',
    subtitle: 'Oasi di Selva',
    place: 'Passerella superiore',
    note: 'Dalla passerella ad arco in legno si dominano la grande cascata, la grotta dei cristalli e il sentiero di ghiaina verso la baita.',
    pos: [2.55, 1.85, -14.5],
    angle: 0.35,
    size: 6.4,
    pitch: 0.18,
  },
  ponte_sud: {
    name: 'Ponte Sud',
    title: 'Il ponte sud',
    subtitle: 'Ingresso dell’anello',
    place: 'Passerella sulla laguna',
    note: 'Punto panoramico ideale per iniziare la passeggiata ad ovale sulla ghiaina, guardando tutta la riserva aprirsi fino alle cime innevate.',
    pos: [0.16, 1.85, 15.0],
    angle: 0.08,
    size: 7.2,
    pitch: 0.19,
  },
  mulino: {
    name: 'Mulino',
    title: 'Il mulino delle mele',
    subtitle: 'Ingranaggio d’acqua',
    place: 'Ruscello ovest',
    note: 'La corrente del ruscello ovest muove la ruota in legno; una leva libera mele mature sullo scivolo fino al bilanciere di foglie.',
    pos: [-10.4, 1.65, -1.2],
    angle: 0.42,
    size: 5.4,
    pitch: 0.18,
  },
  fontana: {
    name: 'Bambù',
    title: 'Fontana e carrucola',
    subtitle: 'Giochi d’acqua',
    place: 'Ruscello est',
    note: 'Un tubo di bambù si riempie e aziona la girandola di foglie e la campanella, mentre una carrucola di liane solleva ghiande e acqua.',
    pos: [7.9, 1.75, -0.9],
    angle: -0.45,
    size: 6.1,
    pitch: 0.19,
  },
  teleferica: {
    name: 'Teleferica',
    title: 'Teleferica delle carote',
    subtitle: 'Azionata dal vento',
    place: 'Altopiano dei soffioni',
    note: 'Una vela di soffione spinta dalla brezza trasporta un cesto di carote tra le due torri sopra la tana dei coniglietti.',
    pos: [-15.5, 2.7, -14.5],
    angle: 0.92,
    size: 4.5,
    pitch: 0.28,
  },
  traghetto: {
    name: 'Traghetto',
    title: 'Traghetto di corteccia',
    subtitle: 'Pista delle castagne',
    place: 'Laguna delle tartarughe',
    note: 'Un piccolo traghetto trainato dalla corrente collega la riva ovest all’isolotto sabbioso e fa rotolare castagne lungo la pista di bambù.',
    pos: [-4.6, 0.78, 9.6],
    angle: 0.34,
    size: 5.1,
    pitch: 0.26,
  },
}

export const habitatGuide: Record<HabitatId, PlaceInfo> = {
  grotta: {
    name: 'Grotta cristalli',
    title: 'Grotta dei cristalli',
    subtitle: 'Quarzi, ametiste e lontra',
    place: 'Parete nord-ovest',
    note: 'Dietro la cascata brillano cristalli azzurri e viola; la lontra scivola nella pozza mentre l’acqua suona l’idro-xilofono di bambù.',
    pos: [-4.4, 1.55, -18.0],
    angle: 0.38,
    size: 5.2,
    pitch: 0.2,
  },
  altopiano: {
    name: 'Altopiano soffioni',
    title: 'Altopiano dei soffioni',
    subtitle: 'Prato del vento e coniglietti',
    place: 'Terrazza alta ovest',
    note: 'Una collina luminosa costellata di soffioni da soffiare al tocco, carote fresche e due coniglietti selvatici.',
    pos: [-15.1, 2.35, -14.2],
    angle: 0.95,
    size: 4.8,
    pitch: 0.38,
  },
  girasoli: {
    name: 'Terrazza girasoli',
    title: 'Terrazza dei girasoli',
    subtitle: 'Lavanda, riccio e miele',
    place: 'Colle est',
    note: 'Tra alti girasoli dorati e filari di lavanda passeggia il riccio vicino alla vite d’acqua con ingranaggi a margherita.',
    pos: [18.5, 2.15, -4.6],
    angle: -2.2,
    size: 4.8,
    pitch: 0.3,
  },
  laguna: {
    name: 'Laguna tartarughe',
    title: 'Laguna delle tartarughe',
    subtitle: 'Isolotto sabbioso e canneti',
    place: 'Riva sud-ovest',
    note: 'L’ansa più ampia e turchese del torrente accoglie la tartaruga al sole, il martin pescatore e decine di pesci colorati.',
    pos: [-3.2, 0.78, 9.8],
    angle: 0.24,
    size: 5.6,
    pitch: 0.27,
  },
  radura: {
    name: 'Radura frutteti',
    title: 'Radura degli orsi e frutteti',
    subtitle: 'Meli, fragole e miele',
    place: 'Prato centrale ovest',
    note: 'Un grande prato soleggiato tra alberi carichi di mele e arance, cespugli di bacche, fragoline selvatiche e il vaso di miele.',
    pos: [-9.2, 1.45, -6.9],
    angle: 0.48,
    size: 6.4,
    pitch: 0.24,
  },
  torrente: {
    name: 'Torrente ninfee',
    title: 'Torrente e ninfee',
    subtitle: 'Rane, libellule e barchetta',
    place: 'Ansa sud-est',
    note: 'Una distesa calma punteggiata di ninfee e fiori di loto rosa dove saltano le rane mentre la foglia-veliero scende verso il ponte sud.',
    pos: [1.6, 0.65, 7.6],
    angle: -0.35,
    size: 6.4,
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
    place: 'Ponte nord',
    note: '«Benvenuta nella magica oasi di Selva. Chiudi un attimo gli occhi, ascolta il torrente che scorre sotto il ponte e immagina che relax, Bea.»',
    pos: [2.8, 1.85, -13.7],
    angle: 0.22,
    size: 3.6,
    pitch: 0.22,
  },
  castori: {
    name: 'I castoretti',
    title: 'I castoretti della diga',
    object: 'Binocolo sulla riva',
    place: 'Diga dei castori',
    note: '«Guarda come lavorano sodo qui lungo il torrente: i castoretti mordono i legnetti come te! Sei un ciukci speciale.»',
    pos: [-9.8, 1.15, 6.2],
    angle: 0.45,
    size: 3.8,
    pitch: 0.2,
  },
  ingegnere: {
    name: 'L’ingegnere',
    title: 'L’ingegnere della valle',
    object: 'Progetti del mulino',
    place: 'Mulino delle mele',
    note: '«Ruote ad acqua, scivoli di mele, bambù e carrucole che girano a ritmo perfetto: sei il mio ingegnere gestionale preferito Bea, queste le hai fatte tu!»',
    pos: [-11.4, 1.35, -2.4],
    angle: 0.48,
    size: 3.8,
    pitch: 0.2,
  },
  bionda: {
    name: 'Oro e verde',
    title: 'Oro del sole e verde del bosco',
    object: 'Cappello di paglia',
    place: 'Terrazza dei girasoli',
    note: '«Tra questi girasoli illuminati dal sole e le foglie nuove del prato ci sono esattamente i tuoi colori: i tuoi capelli biondi come l’ora d’oro e i tuoi occhi verdi come la riserva in primavera.»',
    pos: [17.0, 2.25, -3.5],
    angle: -2.25,
    size: 3.3,
    pitch: 0.28,
  },
  lanterna: {
    name: 'La lanterna',
    title: 'La lanterna di Bea',
    object: 'Lanterna sul portico',
    place: 'Portico della baita',
    note: '«Immagina che relax, Bea: il camino acceso, il profumo del ciliegio in fiore e le lucciole sul fiume. Un piccolo rifugio tutto nostro, per quando vuoi staccare da tutto.»',
    pos: [10.55, 2.45, -15.2],
    angle: -0.32,
    size: 4.0,
    pitch: 0.18,
  },
  ciukci: {
    name: 'Ciukci speciale',
    title: 'Un ciukci speciale',
    object: 'Barattolo di stelle',
    place: 'Laguna delle tartarughe',
    note: '«Anche tra cristalli, coniglietti e tartarughe che si godono il sole, la cosa più bella di questo giardino resta sempre la stessa: sei un ciukci speciale, con gli occhi verdi più luminosi della valle.»',
    pos: [-2.6, 0.55, 10.1],
    angle: 0.25,
    size: 3.7,
    pitch: 0.24,
  },
}
