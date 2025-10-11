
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
    console.error("Erreur critique lors de l'initialisation de Firebase Admin:", error);
  }
}

// Exporte directement les services. Comme le bloc ci-dessus s'exécute lors du premier import,
// l'application sera toujours initialisée lorsque ces fonctions seront appelées.
const auth = admin.auth();
const firestore = admin.firestore();

export { auth as getAdminAuth, firestore as getAdminFirestore };
