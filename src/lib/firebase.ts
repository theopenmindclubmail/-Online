import {getApp, getApps, initializeApp} from 'firebase/app';
import {getAuth} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  getFirestore,
} from 'firebase/firestore/lite';
import firebaseConfig from '../../firebase-applet-config.json';
import type {PhilosopherRecord, PhilosopherWorkRecord} from '../types/philosopher';
import {OperationType, handleFirestoreError} from './firestoreError';

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

let connectionTested = false;

export async function testFirestoreConnection(): Promise<void> {
  if (connectionTested) return;
  if (typeof navigator !== 'undefined' && !navigator.onLine) return;
  connectionTested = true;
  try {
    await getDoc(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testFirestoreConnection();

export async function fetchFirestoreCatalog(): Promise<{
  philosophers: PhilosopherRecord[];
  works: PhilosopherWorkRecord[];
}> {
  const philosophers: PhilosopherRecord[] = [];
  const works: PhilosopherWorkRecord[] = [];

  try {
    const phSnap = await getDocs(collection(db, 'philosophers'));
    phSnap.forEach((d) => {
      philosophers.push(d.data() as PhilosopherRecord);
    });
  } catch (error) {
    if (error instanceof Error && error.message.toLowerCase().includes('permission')) {
      handleFirestoreError(error, OperationType.LIST, 'philosophers');
    }
    return {philosophers: [], works: []};
  }

  try {
    const workSnap = await getDocs(collection(db, 'philosopher_works'));
    workSnap.forEach((d) => {
      const data = d.data() as PhilosopherWorkRecord;
      // Defensive client guarantee: restricted works never expose a pdf_url
      works.push({
        ...data,
        pdf_url: data.is_downloadable ? data.pdf_url : null,
      });
    });
  } catch (error) {
    if (error instanceof Error && error.message.toLowerCase().includes('permission')) {
      handleFirestoreError(error, OperationType.LIST, 'philosopher_works');
    }
  }

  return {philosophers, works};
}
