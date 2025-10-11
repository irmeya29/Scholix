
import * as admin from 'firebase-admin';

// Le "as any" est nécessaire car le système de modules de TypeScript ne gère pas
// parfaitement l'importation directe de fichiers JSON de cette manière.
import serviceAccount from '../../serviceAccountKey.json';

// Ce bloc garantit que l'application Firebase Admin n'est initialisée qu'une SEULE FOIS.
// C'est la méthode la plus fiable pour éviter les erreurs d'initialisation.
if (!admin.apps.length) {
  try {
    admin.initializeApp({
      // L'assertion de type est nécessaire pour faire correspondre le JSON importé
      // au type attendu par le SDK Admin.
      credential: admin.credential.cert(serviceAccount as admin.ServiceAccount),
    });
    console.log("Firebase Admin SDK initialisé avec succès.");
  } catch (error: any) {
    // Cette erreur se produira si le fichier serviceAccountKey.json est mal formé.
    console.error("Erreur critique lors de l'initialisation de Firebase Admin:", error.message);
  }
}

// Exporte directement des fonctions qui retournent les services.
// L'appel à admin.auth() et admin.firestore() se fera uniquement
// quand ces fonctions seront utilisées, garantissant que l'app est initialisée.
const getAdminAuth = () => admin.auth();
const getAdminFirestore = () => admin.firestore();

export { getAdminAuth, getAdminFirestore };
