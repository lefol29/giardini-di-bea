export const species = ['orso', 'castoro', 'scoiattolo', 'ape', 'pesce', 'rana'] as const
export type Species = (typeof species)[number]
export const guide = {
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
