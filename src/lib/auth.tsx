import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {doc, getDoc, serverTimestamp, setDoc, updateDoc} from 'firebase/firestore/lite';
import {createContext, useContext, useEffect, useRef, useState, type ReactNode} from 'react';
import {auth, db} from './firebase';
import {OperationType, handleFirestoreError} from './firestoreError';

export type MemberThemePreference = 'light' | 'dark';

interface AuthContextValue {
  user: User | null;
  authLoading: boolean;
  authError: string | null;
  themePreference: MemberThemePreference;
  enrichedEdition: boolean;
  signInWithGoogle: () => Promise<boolean>;
  logout: () => Promise<void>;
  setThemePreference: (theme: MemberThemePreference) => Promise<void>;
  setEnrichedEdition: (enabled: boolean) => Promise<void>;
  getIdToken: () => Promise<string | null>;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  authLoading: true,
  authError: null,
  themePreference: 'light',
  enrichedEdition: false,
  signInWithGoogle: async () => false,
  logout: async () => {},
  setThemePreference: async () => {},
  setEnrichedEdition: async () => {},
  getIdToken: async () => null,
  clearAuthError: () => {},
});

const MEMBER_UID_STORAGE = 'agora-member-uid';
const THEME_STORAGE = 'agora-theme';

function extractFirebaseAuthError(err: unknown): {code: string; message: string} {
  if (err && typeof err === 'object') {
    const record = err as {code?: unknown; message?: unknown};
    const code = typeof record.code === 'string' ? record.code : '';
    const message = typeof record.message === 'string' ? record.message : '';
    return {code, message};
  }
  return {code: '', message: ''};
}

export function AuthProvider({children}: {children: ReactNode}) {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [themePreference, setThemePreferenceState] = useState<MemberThemePreference>('light');
  const [enrichedEdition, setEnrichedEditionState] = useState<boolean>(false);
  const signInInFlightRef = useRef(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setThemePreferenceState('light');
        setEnrichedEditionState(false);
        try {
          localStorage.removeItem(MEMBER_UID_STORAGE);
          localStorage.setItem(THEME_STORAGE, 'light');
        } catch {
          // Ignore storage error
        }
        setAuthLoading(false);
        return;
      }

      try {
        localStorage.setItem(MEMBER_UID_STORAGE, nextUser.uid);
      } catch {
        // Ignore storage error
      }

      const userRef = doc(db, 'users', nextUser.uid);
      try {
        const snap = await getDoc(userRef);
        if (snap.exists()) {
          const data = snap.data() as {
            themePreference?: MemberThemePreference;
            enrichedEdition?: boolean;
          };
          const resolvedTheme: MemberThemePreference =
            data.themePreference === 'dark' ? 'dark' : 'light';
          const resolvedEnriched = data.enrichedEdition !== false;
          setThemePreferenceState(resolvedTheme);
          setEnrichedEditionState(resolvedEnriched);
          try {
            localStorage.setItem(THEME_STORAGE, resolvedTheme);
          } catch {
            // Ignore storage error
          }
        } else {
          // First sign-in: create private member profile in Firestore
          const newProfile: Record<string, unknown> = {
            uid: nextUser.uid,
            themePreference: 'light',
            enrichedEdition: true,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          if (nextUser.email) newProfile.email = nextUser.email.slice(0, 256);
          if (nextUser.displayName) {
            newProfile.displayName = nextUser.displayName.slice(0, 160);
          }
          if (nextUser.photoURL) newProfile.photoURL = nextUser.photoURL.slice(0, 512);

          await setDoc(userRef, newProfile);
          setThemePreferenceState('light');
          setEnrichedEditionState(true);
        }
      } catch (err: unknown) {
        if (err instanceof Error && err.message.toLowerCase().includes('permission')) {
          try {
            handleFirestoreError(err, OperationType.GET, `users/${nextUser.uid}`);
          } catch {
            // Preserve session cleanly even if profile sync hits offline/rules edge
          }
        }
        setEnrichedEditionState(true);
      } finally {
        setAuthLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const signInWithGoogle = async (): Promise<boolean> => {
    if (signInInFlightRef.current) return false;
    signInInFlightRef.current = true;
    setAuthError(null);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({prompt: 'select_account'});
      const result = await signInWithPopup(auth, provider);
      if (result.user) {
        setUser(result.user);
      }
      return true;
    } catch (err: unknown) {
      const {code, message} = extractFirebaseAuthError(err);
      const combined = `${code} ${message}`;
      console.error('Google Sign-In failed:', code || message, err);

      if (combined.includes('unauthorized-domain')) {
        const host =
          typeof window !== 'undefined' ? window.location.hostname : 'αυτό το domain';
        setAuthError(
          `Το domain «${host}» δεν έχει προστεθεί στα εξουσιοδοτημένα domains του Firebase (auth/unauthorized-domain). Για να ολοκληρώνεται η εγγραφή, πρόσθεσε το «${host}» στο Firebase Console → Authentication → Settings → Authorized domains.`,
        );
      } else if (combined.includes('popup-closed-by-user')) {
        setAuthError('Το παράθυρο σύνδεσης έκλεισε πριν ολοκληρωθεί η δημιουργία προφίλ.');
      } else if (combined.includes('cancelled-popup-request')) {
        setAuthError('Υπήρχε ήδη ένα ανοιχτό παράθυρο σύνδεσης Google. Δοκίμασε ξανά με ένα κλικ.');
      } else if (combined.includes('popup-blocked')) {
        setAuthError(
          'Ο περιηγητής εμπόδισε το παράθυρο σύνδεσης. Επίτρεψε τα αναδυόμενα παράθυρα (pop-ups) για αυτή τη σελίδα.',
        );
      } else if (combined.includes('operation-not-allowed')) {
        setAuthError(
          'Η σύνδεση με Google δεν είναι ενεργοποιημένη στις ρυθμίσεις παρόχων του Firebase Authentication (auth/operation-not-allowed).',
        );
      } else if (combined.includes('network-request-failed')) {
        setAuthError(
          'Πρόβλημα δικτύου κατά τη σύνδεση με τους διακομιστές Google. Έλεγξε τη σύνδεσή σου και δοκίμασε ξανά.',
        );
      } else if (combined.includes('web-storage-unsupported')) {
        setAuthError(
          'Ο περιηγητής μπλοκάρει την αποθήκευση συνεδρίας (cookies/storage) που απαιτείται για τη σύνδεση Google.',
        );
      } else {
        setAuthError(
          code
            ? `Δεν κατέστη δυνατή η ολοκλήρωση της σύνδεσης (${code}). Δοκίμασε ξανά.`
            : 'Δεν κατέστη δυνατή η σύνδεση αυτή τη στιγμή. Δοκίμασε ξανά.',
        );
      }
      return false;
    } finally {
      signInInFlightRef.current = false;
    }
  };

  const logout = async () => {
    setAuthError(null);
    await signOut(auth);
  };

  const setThemePreference = async (nextTheme: MemberThemePreference) => {
    if (!user) return;
    setThemePreferenceState(nextTheme);
    try {
      localStorage.setItem(THEME_STORAGE, nextTheme);
    } catch {
      // Ignore storage error
    }
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        themePreference: nextTheme,
        updatedAt: serverTimestamp(),
      });
    } catch (err: unknown) {
      if (err instanceof Error && err.message.toLowerCase().includes('permission')) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
      }
    }
  };

  const setEnrichedEdition = async (enabled: boolean) => {
    if (!user) return;
    setEnrichedEditionState(enabled);
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        enrichedEdition: enabled,
        updatedAt: serverTimestamp(),
      });
    } catch (err: unknown) {
      if (err instanceof Error && err.message.toLowerCase().includes('permission')) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
      }
    }
  };

  const getIdToken = async (): Promise<string | null> => {
    if (!auth.currentUser) return null;
    try {
      return await auth.currentUser.getIdToken();
    } catch {
      return null;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        authLoading,
        authError,
        themePreference,
        enrichedEdition,
        signInWithGoogle,
        logout,
        setThemePreference,
        setEnrichedEdition,
        getIdToken,
        clearAuthError: () => setAuthError(null),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  return useContext(AuthContext);
}
