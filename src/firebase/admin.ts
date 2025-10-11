import * as admin from 'firebase-admin';
import serviceAccount from '../../serviceAccountKey.json';

// This is a singleton pattern to ensure we only initialize the app once.
if (!admin.apps.length) {
  try {
    // The type assertion is necessary because the JSON file is not a module.
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount as admin.ServiceAccount),
    });
  } catch (error: any) {
    console.error('Firebase admin initialization error', error.stack);
  }
}

export const getAdminAuth = () => admin.auth();
export const getAdminFirestore = () => admin.firestore();
