import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import appletConfig from "../../firebase-applet-config.json";

// User's own custom Firebase project configuration:
const userFirebaseConfig = {
  apiKey: "AIzaSyC4dyr6uIcTQ92FTA0EMNc78sf9v3xisj4",
  authDomain: "kallan-menswear-atlier.firebaseapp.com",
  projectId: "kallan-menswear-atlier",
  storageBucket: "kallan-menswear-atlier.firebasestorage.app",
  messagingSenderId: "1019878195926",
  appId: "1:1019878195926:web:2c4cf7cd8f54675509ff77",
  measurementId: "G-Z7NP0B6LNN"
};

// Sandboxed Firebase project configuration:
const sandboxFirebaseConfig = {
  apiKey: appletConfig.apiKey,
  authDomain: appletConfig.authDomain,
  projectId: appletConfig.projectId,
  storageBucket: appletConfig.storageBucket,
  messagingSenderId: appletConfig.messagingSenderId,
  appId: appletConfig.appId,
  measurementId: appletConfig.measurementId
};

// We prioritize the user's custom project configuration because they have fully enabled Email/Password
// and Google Authentication in their Firebase Console for "kallan-menswear-atlier", whereas
// the sandboxed project does not have Email/Password auth enabled.
const useSandbox = false;
const firebaseConfig = useSandbox && appletConfig.apiKey ? sandboxFirebaseConfig : userFirebaseConfig;

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

export const auth = getAuth(app);

// Critical: If using sandbox, we must pass its custom databaseId, otherwise we default to "(default)"
export const db = getFirestore(app, useSandbox ? (appletConfig.firestoreDatabaseId || "(default)") : "(default)");

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}



