export const COUNTRIES = [
  { value: "BF", label: "Burkina Faso" },
  { value: "CI", label: "Côte d'Ivoire" },
  { value: "SN", label: "Sénégal" },
  { value: "ML", label: "Mali" },
  { value: "NE", label: "Niger" },
  { value: "BJ", label: "Bénin" },
  { value: "TG", label: "Togo" },
  { value: "CM", label: "Cameroun" },
  { value: "FR", label: "France" },
  { value: "BE", label: "Belgique" },
  { value: "US", label: "United States" },
  { value: "CA", label: "Canada" },
];

export const LANGUAGES = [
    { value: "EN", label: "English" },
    { value: "FR", label: "Français" },
]

export const CLASSES = [
    // Primaire
    { value: 'CP1', label: 'CP1', level: 'primaire' },
    { value: 'CP2', label: 'CP2', level: 'primaire' },
    { value: 'CE1', label: 'CE1', level: 'primaire' },
    { value: 'CE2', label: 'CE2', level: 'primaire' },
    { value: 'CM1', label: 'CM1', level: 'primaire' },
    { value: 'CM2', label: 'CM2', level: 'primaire' },
    // Secondaire (Général)
    { value: '6e', label: '6ème', level: 'secondaire' },
    { value: '5e', label: '5ème', level: 'secondaire' },
    { value: '4e', label: '4ème', level: 'secondaire' },
    { value: '3e', label: '3ème', level: 'secondaire' },
    { value: '2nde', label: 'Seconde', level: 'secondaire' },
    { value: '1ere', label: 'Première', level: 'secondaire' },
    { value: 'Tle', label: 'Terminale', level: 'secondaire' },
    // Secondaire (Technique)
    { value: '6e-tech', label: '6ème Technique', level: 'technique' },
    { value: '5e-tech', label: '5ème Technique', level: 'technique' },
    { value: '4e-tech', label: '4ème Technique', level: 'technique' },
    { value: '3e-tech', label: '3ème Technique', level: 'technique' },
    { value: '2nde-tech', label: 'Seconde Technique', level: 'technique' },
    { value: '1ere-tech', label: 'Première Technique', level: 'technique' },
    { value: 'Tle-tech', label: 'Terminale Technique', level: 'technique' },
];

export const SUBJECTS = {
    primaire: [
        { value: 'maths', label: 'Mathématiques' },
        { value: 'lecture', label: 'Lecture' },
        { value: 'ecriture', label: 'Écriture' },
        { value: 'histoire', label: 'Histoire' },
        { value: 'geographie', label: 'Géographie' },
    ],
    secondaire: [
        { value: 'maths', label: 'Mathématiques' },
        { value: 'francais', label: 'Français' },
        { value: 'histoire-geo', label: 'Histoire-Géographie' },
        { value: 'svt', label: 'Sciences de la Vie et de la Terre' },
        { value: 'physique-chimie', label: 'Physique-Chimie' },
        { value: 'anglais', label: 'Anglais' },
    ],
    technique: [
        { value: 'maths-tech', label: 'Mathématiques Techniques' },
        { value: 'dessin-tech', label: 'Dessin Technique' },
        { value: 'mecanique', label: 'Mécanique' },
        { value: 'electronique', label: 'Électronique' },
        { value: 'genie-civil', label: 'Génie Civil' },
    ],
};
