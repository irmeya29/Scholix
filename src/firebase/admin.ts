
import * as admin from 'firebase-admin';

// Importez la clé de service. Assurez-vous que le chemin est correct.
// Le "as any" est une solution de contournement pour le système de modules de TypeScript avec les fichiers JSON.
import serviceAccount from '../../serviceAccountKey.json';

// Ce bloc garantit que l'initialisation ne se produit qu'une seule fois.
if (!admin.apps.length) {
  try {
    admin.initializeApp({
      // Le type assertion est nécessaire car le fichier JSON n'est pas un module standard.
      credential: admin.credential.cert(serviceAccount as admin.ServiceAccount),
    });
    console.log("Firebase Admin SDK initialisé avec succès.");
  } catch (error: any) {
    console.error("Erreur critique lors de l'initialisation de Firebase Admin:", error);
  }
}

// Exportez des fonctions qui retournent les services.
// Celles-ci ne seront appelées qu'après l'initialisation réussie.
export const getAdminAuth = () => admin.auth();
export const getAdminFirestore = () => admin.firestore();
