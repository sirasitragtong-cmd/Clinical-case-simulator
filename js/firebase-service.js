/**
 * firebase-service.js
 * Firebase Auth & Cloud Firestore Service Layer
 * Connected for Production Deployment
 */
(function() {
    'use strict';

    // Firebase Configuration
    const firebaseConfig = {
        apiKey: "AIzaSyDKCpsjuRfGnrSCbVbLipXZIzmdpoNBDXw",
        authDomain: "web-soap-a7b43.firebaseapp.com",
        projectId: "web-soap-a7b43",
        storageBucket: "web-soap-a7b43.firebasestorage.app",
        messagingSenderId: "68987375223",
        appId: "1:68987375223:web:7defe1fabc83fcdfb9c072",
        measurementId: "G-G5CDC2V5KQ"
    };

    // Initialize Firebase
    if (typeof firebase !== 'undefined') {
        if (!firebase.apps.length) {
            firebase.initializeApp(firebaseConfig);
            console.log('[Firebase Service] App initialized successfully.');
        }
    } else {
        console.error('[Firebase Service Error] Firebase SDK not loaded in window.');
    }

    const auth = typeof firebase !== 'undefined' ? firebase.auth() : null;
    const db   = typeof firebase !== 'undefined' ? firebase.firestore() : null;

    // ─── Session Persistence ───────────────────────────────────
    // Compat SDK equivalent of setPersistence(auth, browserLocalPersistence).
    // LOCAL survives tab close and refresh; this is set before any sign-in
    // call so the very first login already writes a durable session.
    let persistenceReady = Promise.resolve();
    if (auth) {
        persistenceReady = auth
            .setPersistence(firebase.auth.Auth.Persistence.LOCAL)
            .then(() => console.log('[Auth] Persistence set to LOCAL (survives refresh).'))
            .catch(err => console.error('[Auth Error] setPersistence failed:', err));
    }

    // ─── Auth Ready Gate ───────────────────────────────────────
    // Resolves exactly once, on the FIRST onAuthStateChanged callback.
    // Until it settles the app cannot know whether a session is being
    // restored, so the UI must show the splash rather than guess.
    window.authReadyPromise = new Promise(resolve => {
        if (!auth) {
            console.warn('[Auth] SDK unavailable — resolving authReadyPromise with null.');
            resolve(null);
            return;
        }

        let settled = false;
        const unsubscribe = auth.onAuthStateChanged(
            user => {
                if (settled) return;
                settled = true;
                console.log('[Auth] Initial state resolved:', user ? (user.email || user.uid) : 'no session');
                if (typeof unsubscribe === 'function') unsubscribe();
                resolve(user);
            },
            err => {
                if (settled) return;
                settled = true;
                console.error('[Auth Error] Initial state check failed:', err);
                resolve(null);
            }
        );

        // Safety valve: never let the splash hang forever on a network stall.
        setTimeout(() => {
            if (settled) return;
            settled = true;
            console.warn('[Auth] Initial state timed out after 8s — continuing as signed out.');
            resolve(null);
        }, 8000);
    });

    // ─── Authentication Service ────────────────────────────────
    const AuthService = {
        /**
         * Sign in using Google Auth Provider via Popup
         */
        loginWithGoogle: async function() {
            if (!auth) throw new Error('Firebase Auth unavailable');
            await persistenceReady;
            const provider = new firebase.auth.GoogleAuthProvider();
            provider.setCustomParameters({ prompt: 'select_account' });
            try {
                const result = await auth.signInWithPopup(provider);
                console.log('[Auth] Google Sign-In success:', result.user.displayName);
                return result.user;
            } catch (error) {
                console.error('[Auth Error] Google Sign-In failed:', error);
                throw error;
            }
        },

        /**
         * Sign in anonymously for guest sessions
         */
        loginAnonymously: async function() {
            if (!auth) throw new Error('Firebase Auth unavailable');
            await persistenceReady;
            try {
                const result = await auth.signInAnonymously();
                console.log('[Auth] Anonymous Sign-In success:', result.user.uid);
                return result.user;
            } catch (error) {
                console.error('[Auth Error] Anonymous Sign-In failed:', error);
                throw error;
            }
        },

        /**
         * Listen to authentication state changes
         */
        onAuthStateChanged: function(callback) {
            if (!auth) return () => {};
            return auth.onAuthStateChanged(user => {
                if (user) {
                    console.log('[Auth] State changed: User logged in ->', user.email || user.displayName || user.uid);
                } else {
                    console.log('[Auth] State changed: User logged out');
                }
                if (typeof callback === 'function') callback(user);
            });
        },

        /**
         * Get current authenticated user
         */
        getCurrentUser: function() {
            return auth ? auth.currentUser : null;
        },

        /**
         * Logout user
         */
        logout: async function() {
            if (!auth) return;
            await auth.signOut();
            console.log('[Auth] User signed out.');
        }
    };

    // ─── Database Service (Firestore) ──────────────────────────
    const DBService = {
        /**
         * Save case playthrough attempt result to Firestore 'user_attempts' collection
         */
        saveCaseAttempt: async function(attemptData) {
            if (!db) {
                console.warn('[DB Service] Firestore unavailable. Attempt data skipped.');
                return null;
            }

            const currentUser = AuthService.getCurrentUser();
            if (!currentUser || !currentUser.uid || currentUser.isAnonymous) return null;
            if (attemptData.uid && attemptData.uid !== currentUser.uid) return null;

            const payload = {
                uid: currentUser.uid,
                userEmail: currentUser.email || '',
                displayName: currentUser.displayName || '',
                caseId: attemptData.caseId || 'case_001',
                finalScore: attemptData.finalScore !== undefined ? attemptData.finalScore : 0,
                maxScore: attemptData.maxScore !== undefined ? attemptData.maxScore : 0,
                completedSteps: attemptData.completedSteps || 0,
                totalSteps: attemptData.totalSteps || 0,
                mistakeHistory: attemptData.mistakeHistory || {},
                isFatal: Boolean(attemptData.isFatal),
                completedAt: firebase.firestore.FieldValue.serverTimestamp()
            };

            // Optional analytics fields. Copied only when the engine actually
            // supplied them, so a field is either a real measurement or absent
            // — never a zero standing in for "we did not record this".
            [
                'caseVersion', 'schemaVersion', 'stepLog', 'durationSec',
                'gradedSteps', 'perfectSteps', 'wrongPicks', 'bestStepStreak',
                'localHour', 'localDayKey', 'localWeekday', 'dtpTag', 'dtpCorrect'
            ].forEach(k => {
                if (attemptData[k] !== undefined) payload[k] = attemptData[k];
            });

            try {
                const docRef = await db.collection('user_attempts').add(payload);
                console.log('[DB Service] Case attempt successfully saved to Firestore with ID:', docRef.id);
                return docRef;
            } catch (error) {
                console.error('[DB Service Error] Failed to write to user_attempts:', error);
                throw error;
            }
        },

        /**
         * Read this user's own attempt history.
         * Returns { ok, reason, rows } — never throws, so the UI can show a
         * truthful state instead of an empty panel that looks like "no data".
         */
        getMyAttempts: async function() {
            if (!db) return { ok: false, reason: 'offline', rows: [] };

            const user = AuthService.getCurrentUser();
            if (!user || !user.uid) return { ok: false, reason: 'signed-out', rows: [] };
            if (user.isAnonymous) return { ok: false, reason: 'guest', rows: [] };
            const uid = user.uid;

            try {
                const snap = await db.collection('user_attempts')
                    .where('uid', '==', uid)
                    .limit(200)
                    .get();

                // A sign-out or account switch can finish before this request.
                const current = AuthService.getCurrentUser();
                if (!current || current.isAnonymous || current.uid !== uid) {
                    return { ok: false, reason: 'account-changed', rows: [] };
                }
                const rows = snap.docs
                    .map(d => Object.assign({ id: d.id }, d.data()))
                    .filter(row => row.uid === uid);
                // Sort client-side so no composite index is required.
                rows.sort((a, b) => {
                    const ta = a.completedAt && a.completedAt.seconds ? a.completedAt.seconds : 0;
                    const tb = b.completedAt && b.completedAt.seconds ? b.completedAt.seconds : 0;
                    return tb - ta;
                });
                return { ok: true, reason: null, rows: rows };
            } catch (error) {
                console.error('[DB Service Error] getMyAttempts failed:', error);
                return {
                    ok: false,
                    reason: error.code === 'permission-denied' ? 'permission-denied' : 'error',
                    rows: [],
                    message: error.message
                };
            }
        },

        // Keep the legacy API until a publishable Training summary exists.
        // Neither rankings nor cohort analytics may read raw attempts.
        getLeaderboard: async function() {
            return { ok: false, reason: 'summary-unavailable', rows: [] };
        },

        getAllAttempts: async function() {
            return { ok: false, reason: 'summary-unavailable', rows: [] };
        }
    };

    // Export to global window scope
    window.AuthService = AuthService;
    window.DBService = DBService;
    window.FirebaseService = { AuthService, DBService };

})();
