// Use Firebase v9+ modular SDK
import { initializeApp } from "firebase/app";
import { getDatabase, ref, onValue, set, query, limitToLast, get, type Unsubscribe } from "firebase/database";
import { getAuth, signInAnonymously, type Auth } from "firebase/auth";
import type { FirebaseSensorData, DeviceStates } from '../types';

// This configuration object is used to connect to your Firebase project.
// Ensure these values are correct for your project.
const firebaseConfig = {
    apiKey: "AIzaSyAHpcNZNRbJeSSA1pD7_Y9z4lkBkwHjiAI",
    authDomain: "edu-energy-a2b55.firebaseapp.com",
    databaseURL: "https://edu-energy-a2b55-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "edu-energy-a2b55",
    storageBucket: "edu-energy-a2b55.appspot.com",
    messagingSenderId: "875180739303",
    appId: "1:875180739303:web:d0d08d181129c36d9df042",
    measurementId: "G-24L6DG1SBJ"
};

let db: ReturnType<typeof getDatabase> | null = null;
let auth: Auth | null = null;
let initError: Error | null = null;

// This promise ensures that no database operations are attempted before
// the app has successfully initialized Firebase and signed in.
const firebaseReady = new Promise<void>((resolve, reject) => {
    try {
        const app = initializeApp(firebaseConfig);
        db = getDatabase(app, firebaseConfig.databaseURL);
        auth = getAuth(app);

        signInAnonymously(auth)
            .then(() => {
                console.log("Firebase: Signed in anonymously successfully.");
                resolve();
            })
            .catch((error) => {
                console.error("Firebase: Anonymous sign-in failed.", error);
                initError = error;
                reject(error);
            });
    } catch (e) {
        console.error("Firebase: Initialization failed.", e);
        if (e instanceof Error) {
            initError = e;
        } else {
            initError = new Error("An unknown error occurred during Firebase initialization.");
        }
        reject(initError);
    }
});


export const listenToLatestSensorData = (
    onDataReceived: (data: FirebaseSensorData) => void,
    onError: (error: Error) => void
): Unsubscribe => {
    let unsubscribe: Unsubscribe = () => {};

    firebaseReady.then(() => {
        if (!db) {
            // This case should ideally not be reached if firebaseReady resolved.
            onError(new Error("Firebase Database is not available."));
            return;
        }
        const sensorDataRef = ref(db, 'sensor_data');
        const sensorDataQuery = query(sensorDataRef, limitToLast(1));
        
        unsubscribe = onValue(sensorDataQuery, (snapshot) => {
            if (snapshot.exists()) {
                const data = snapshot.val();
                const latestEntryKey = Object.keys(data)[0];
                const latestEntry: FirebaseSensorData = data[latestEntryKey];
                onDataReceived(latestEntry);
            } else {
                onError(new Error("Connected, but no sensor data found at '/sensor_data'. Ensure the IoT device is sending data."));
            }
        }, (error) => {
            console.error("Firebase read error:", error);
            onError(error);
        });

    }).catch(err => {
        // This will catch initialization or authentication errors.
        onError(err);
    });

    // Return a function that can call the actual unsubscribe function once it's available.
    return () => {
        if (unsubscribe) {
            unsubscribe();
        }
    };
};

export const fetchHistoricalSensorData = async (limit: number): Promise<FirebaseSensorData[]> => {
    await firebaseReady;
    if (initError || !db) {
        throw initError || new Error("Firebase is not initialized.");
    }

    const sensorDataRef = ref(db, 'sensor_data');
    const sensorDataQuery = query(sensorDataRef, limitToLast(limit));

    const snapshot = await get(sensorDataQuery);
    if (snapshot.exists()) {
        const data = snapshot.val();
        const historicalData: FirebaseSensorData[] = Object.values(data);
        // Sort by timestamp to ensure chronological order, handling missing timestamps
        historicalData.sort((a, b) => (a.timestamp || 0) - (b.timestamp || 0));
        return historicalData;
    } else {
        return []; // Return empty array if no data is found
    }
};


// Maps frontend device names to the keys the IoT device expects in the 'controls' path.
const deviceControlMap: { [key in keyof DeviceStates]: string } = {
    fan: 'fan',
    lights: 'lights',
    ac: 'ac',
    projector: 'projector',
};

export const updateDeviceControl = async (device: keyof DeviceStates, isOn: boolean): Promise<void> => {
    // Wait for initialization and authentication to complete before proceeding.
    await firebaseReady;
    
    if (initError || !db) {
        throw initError || new Error("Firebase is not initialized.");
    }
    
    const controlKey = deviceControlMap[device];
    if (!controlKey) {
        const errorMessage = `Invalid device key: ${device}. No control mapping found.`;
        console.error(errorMessage);
        throw new Error(errorMessage);
    }

    const controlRef = ref(db, `controls/${controlKey}`);
    // This 'set' operation will now be authenticated.
    await set(controlRef, isOn);
};