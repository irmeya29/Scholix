// src/firebase/admin.ts
import * as admin from 'firebase-admin';

// Variable pour garder une trace de l'initialisation
let isFirebaseAdminInitialized = false;

/**
 * Initialise le SDK Firebase Admin s'il ne l'est pas déjà.
 * Cette fonction est conçue pour être appelée au début de chaque exécution côté serveur
 * qui nécessite les services d'administration Firebase.
 */
function initializeFirebaseAdmin() {
  // Ne rien faire si l'application est déjà initialisée
  if (admin.apps.length > 0) {
    isFirebaseAdminInitialized = true;
    return;
  }

  try {
    // Appeler initializeApp sans arguments.
    // Dans un environnement Google Cloud (comme App Hosting), le SDK
    // détecte automatiquement les informations d'identification.
    admin.initializeApp();
    isFirebaseAdminInitialized = true;
    console.log("Firebase Admin SDK initialized successfully.");
  } catch (error: any) {
    // Si l'initialisation échoue, c'est une erreur critique.
    console.error("CRITICAL: Firebase Admin SDK initialization failed.", error);
    // Dans un cas réel, vous pourriez vouloir lever une exception ou quitter le processus
    // pour éviter des erreurs en cascade.
    throw new Error(`Failed to initialize Firebase Admin: ${error.message}`);
  }
}

/**
 * Obtient l'instance du service Auth du SDK Admin.
 * Garantit que le SDK est initialisé avant de retourner le service.
 * @returns L'instance du service Auth.
 */
export function getAdminAuth() {
  if (!isFirebaseAdminInitialized) {
    initializeFirebaseAdmin();
  }
  return admin.auth();
}

/**
 * Obtient l'instance du service Firestore du SDK Admin.
 * Garantit que le SDK est initialisé avant de retourner le service.
 * @returns L'instance du service Firestore.
 */
export function getAdminFirestore() {
  if (!isFirebaseAdminInitialized) {
    initializeFirebaseAdmin();
  }
  return admin.firestore();
}
