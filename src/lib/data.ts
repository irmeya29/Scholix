import { allCountries } from './countries';

export const COUNTRIES = allCountries;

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
    // Informatique
    { value: 'info-debutant', label: 'Informatique - Débutant', level: 'informatique' },
    { value: 'info-intermediaire', label: 'Informatique - Intermédiaire', level: 'informatique' },
    { value: 'info-avance', label: 'Informatique - Avancé', level: 'informatique' },
];

export const SUBJECTS = {
    primaire: {
        CP1: [
            { value: 'lecture-cp1', label: 'Lecture' },
            { value: 'ecriture-cp1', label: 'Écriture' },
            { value: 'maths-cp1-calcul', label: 'Maths - Calcul (nombres jusqu\'à 100)' },
            { value: 'maths-cp1-problemes', label: 'Maths - Problèmes simples' },
        ],
        CP2: [
            { value: 'lecture-cp2', label: 'Lecture' },
            { value: 'ecriture-cp2', label: 'Écriture' },
            { value: 'maths-cp2-calcul', label: 'Maths - Calcul (4 opérations de base)' },
            { value: 'maths-cp2-geometrie', label: 'Maths - Géométrie (formes simples)' },
            { value: 'maths-cp2-problemes', label: 'Maths - Problèmes' },
        ],
        CE1: [
            { value: 'lecture-ce1', label: 'Lecture & Compréhension' },
            { value: 'conjugaison-ce1', label: 'Conjugaison' },
            { value: 'grammaire-ce1', label: 'Grammaire' },
            { value: 'maths-ce1-calcul', label: 'Maths - Calcul (multiplication, division)' },
            { value: 'maths-ce1-geometrie', label: 'Maths - Géométrie' },
            { value: 'maths-ce1-problemes', label: 'Maths - Problèmes' },
            { value: 'sciences-observation-ce1', label: 'Sciences d\'Observation' },
            { value: 'education-civique-morale-ce1', label: 'Éducation Civique et Morale' },
        ],
        CE2: [
            { value: 'lecture-ce2', label: 'Lecture & Compréhension' },
            { value: 'conjugaison-ce2', label: 'Conjugaison (temps simples)' },
            { value: 'grammaire-ce2', label: 'Grammaire (nature et fonction)' },
            { value: 'maths-ce2-calcul', label: 'Maths - Fractions simples, nombres décimaux' },
            { value: 'maths-ce2-geometrie', label: 'Maths - Géométrie (solides, angles)' },
            { value: 'maths-ce2-problemes', label: 'Maths - Problèmes complexes' },
            { value: 'sciences-observation-ce2', label: 'Sciences d\'Observation' },
            { value: 'education-civique-morale-ce2', label: 'Éducation Civique et Morale' },
        ],
        CM1: [
            { value: 'lecture-cm1', label: 'Lecture & Analyse de texte' },
            { value: 'conjugaison-cm1', label: 'Conjugaison (tous les temps)' },
            { value: 'grammaire-cm1', label: 'Grammaire (analyse de phrase)' },
            { value: 'maths-cm1-calcul', label: 'Maths - Fractions, décimaux, proportionnalité' },
            { value: 'maths-cm1-geometrie', label: 'Maths - Géométrie (théorèmes de base)' },
            { value: 'maths-cm1-problemes', label: 'Maths - Problèmes à plusieurs étapes' },
            { value: 'histoire-cm1', label: 'Histoire' },
            { value: 'geographie-cm1', label: 'Géographie' },
            { value: 'sciences-observation-cm1', label: 'Sciences d\'Observation' },
            { value: 'education-civique-morale-cm1', label: 'Éducation Civique et Morale' },
        ],
        CM2: [
            { value: 'lecture-cm2', label: 'Lecture & Esprit critique' },
            { value: 'conjugaison-cm2', label: 'Conjugaison (révision approfondie)' },
            { value: 'grammaire-cm2', label: 'Grammaire (analyse logique)' },
            { value: 'maths-cm2-calcul', label: 'Maths - Pourcentages, échelles, aires, volumes' },
            { value: 'maths-cm2-geometrie', label: 'Maths - Géométrie (transformations)' },
            { value: 'maths-cm2-problemes', label: 'Maths - Problèmes complexes et logiques' },
            { value: 'histoire-cm2', label: 'Histoire' },
            { value: 'geographie-cm2', label: 'Géographie' },
            { value: 'sciences-observation-cm2', label: 'Sciences d\'Observation' },
            { value: 'education-civique-morale-cm2', label: 'Éducation Civique et Morale' },
        ]
    },
    secondaire: [
        { value: 'maths', label: 'Mathématiques' },
        { value: 'francais', label: 'Français' },
        { value: 'histoire-geo', label: 'Histoire-Géographie' },
        { value: 'svt', label: 'Sciences de la Vie et de la Terre' },
        { value: 'physique-chimie', label: 'Physique-Chimie' },
        { value: 'anglais', label: 'Anglais' },
        { value: 'philosophie', label: 'Philosophie' },
    ],
    technique: [
        { value: 'maths-tech', label: 'Mathématiques Techniques' },
        { value: 'dessin-tech', label: 'Dessin Technique' },
        { value: 'mecanique', label: 'Mécanique' },
        { value: 'electronique', label: 'Électronique' },
        { value: 'electrotechnique', label: 'Électrotechnique' },
        { value: 'genie-civil', label: 'Génie Civil' },
        { value: 'informatique-industrielle', label: 'Informatique Industrielle' },
    ],
    informatique: [
        { value: 'algorithmique', label: 'Algorithmique et Logique' },
        { value: 'langage-c', label: 'Langage C' },
        { value: 'html-css', label: 'HTML / CSS' },
        { value: 'javascript', label: 'JavaScript' },
        { value: 'bases-de-donnees', label: 'Bases de Données (SQL)' },
        { value: 'reseaux', label: 'Réseaux Informatiques' },
    ]
};
