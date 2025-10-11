
// src/firebase/admin.ts
import * as admin from 'firebase-admin';

// This is a singleton pattern to ensure we only initialize the app once.
let app: admin.app.App | null = null;

// IMPORTANT: Never expose this file or the service account details to the client-side.
// This file should only be imported in server-side code (e.g., API routes, server actions).
const serviceAccount = {
  "type": "service_account",
  "project_id": "studio-5750083957-97e01",
  "private_key_id": "d02919864fab28a50652613945d81b89914b434c",
  // The private key is now directly included but should be from a secure source.
  "private_key": process.env.FIREBASE_PRIVATE_KEY,
  "client_email": "firebase-adminsdk-qg2l0@studio-5750083957-97e01.iam.gserviceaccount.com",
  "client_id": "111718047223793745262",
  "auth_uri": "https://accounts.google.com/o/oauth2/auth",
  "token_uri": "https://oauth2.googleapis.com/token",
  "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
  "client_x509_cert_url": "https://www.googleapis.com/robot/v1/metadata/x509/firebase-adminsdk-qg2l0%40studio-5750083957-97e01.iam.gserviceaccount.com"
};

function initializeAdmin() {
    if (!app) {
        if (!process.env.FIREBASE_PRIVATE_KEY) {
            throw new Error("FIREBASE_PRIVATE_KEY environment variable is not set.");
        }
        try {
            app = admin.initializeApp({
                credential: admin.credential.cert({
                    projectId: serviceAccount.project_id,
                    clientEmail: serviceAccount.client_email,
                    privateKey: serviceAccount.private_key!.replace(/\\n/g, '\n'),
                })
            });
        } catch (e: any) {
            console.error("Error initializing admin app:", e);
            throw new Error("Failed to initialize Firebase Admin SDK. " + e.message);
        }
    }
}

export function getAdminAuth() {
  if (!app) {
    initializeAdmin();
  }
  return app!.auth();
}

export function getAdminFirestore() {
  if (!app) {
    initializeAdmin();
  }
  return app!.firestore();
}

