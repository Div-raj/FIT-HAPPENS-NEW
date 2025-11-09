


import React, { createContext, useState, useEffect, useContext } from 'react';
import { auth, db } from './firebase';
import { onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import type { User as FirebaseUser } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { User, Gender, FitnessGoal, FitnessLevel } from '../types';

// Helper to create a default profile for new users
const createDefaultUserProfile = (firebaseUser: FirebaseUser): User => ({
    uid: firebaseUser.uid,
    email: firebaseUser.email || '',
    name: '', // Empty name triggers onboarding
    gender: Gender.PreferNotToSay,
    age: 0,
    currentWeight: 0,
    fitnessGoal: FitnessGoal.Maintain,
    targetWeight: 0,
    fitnessLevel: FitnessLevel.Beginner,
    equipment: [],
    muscleGroups: [],
    brainGymScore: 0,
    quizScore: 0,
    memoryScore: 0,
    wordsearchScore: 0,
    sudokuScore: 0,
    checkersScore: 0,
    chessScore: 0,
    meditationHours: 0,
    streak: 0,
    workoutSessions: 0,
    workoutLogs: [],
    weightHistory: [],
    customWorkoutPlan: {},
});

// A helper function to create a plain object for Firestore, stripping any internal properties
const sanitizeUserForFirestore = (user: User): Record<string, any> => {
    // This ensures we only save the data defined in our User type
    // and creates a plain object that is safe to serialize.
    return {
        uid: user.uid,
        email: user.email,
        name: user.name,
        gender: user.gender,
        age: user.age,
        currentWeight: user.currentWeight,
        fitnessGoal: user.fitnessGoal,
        targetWeight: user.targetWeight,
        fitnessLevel: user.fitnessLevel,
        equipment: user.equipment,
        muscleGroups: user.muscleGroups,
        brainGymScore: user.brainGymScore,
        quizScore: user.quizScore,
        memoryScore: user.memoryScore,
        wordsearchScore: user.wordsearchScore,
        sudokuScore: user.sudokuScore,
        checkersScore: user.checkersScore,
        chessScore: user.chessScore,
        meditationHours: user.meditationHours,
        streak: user.streak,
        workoutSessions: user.workoutSessions,
        workoutLogs: user.workoutLogs,
        weightHistory: user.weightHistory,
        customWorkoutPlan: user.customWorkoutPlan,
    };
};

export const login = (email: string, password?: string) => {
    return signInWithEmailAndPassword(auth, email, password!);
};

export const signup = async (email: string, password?: string) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password!);
    const { user: firebaseUser } = userCredential;
    const newUserProfile = createDefaultUserProfile(firebaseUser);
    // Create user document in Firestore
    await setDoc(doc(db, 'users', firebaseUser.uid), newUserProfile);
    return userCredential;
};

export const loginWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    const result = await signInWithPopup(auth, provider);
    const { user: firebaseUser } = result;

    // Check if user already has a document in Firestore
    const userDocRef = doc(db, 'users', firebaseUser.uid);
    const userDocSnap = await getDoc(userDocRef);

    if (!userDocSnap.exists()) {
        // If it's a new user, create their profile document
        const newUserProfile = createDefaultUserProfile(firebaseUser);
        newUserProfile.name = firebaseUser.displayName || ''; // Prefill name from Google
        await setDoc(userDocRef, newUserProfile);
    }
    return result;
};

export const logout = () => {
    return signOut(auth);
};

interface UserContextType {
    user: User | null;
    setUser: (user: User | null) => void; // This is now for optimistic updates only
    saveUser: (user: User) => Promise<void>;
    loading: boolean;
}

const UserContext = createContext<UserContextType>({
    user: null,
    setUser: () => {},
    saveUser: async () => {},
    loading: true,
});

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUserState] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            console.log('Auth state changed:', firebaseUser ? 'User logged in' : 'User logged out');
            setLoading(true);
            if (firebaseUser) {
                // User is signed in, fetch their profile from Firestore
                const userDocRef = doc(db, 'users', firebaseUser.uid);
                const userDocSnap = await getDoc(userDocRef);
                if (userDocSnap.exists()) {
                    // Sanitize on read to ensure the state object is a plain POJO
                    const userData = sanitizeUserForFirestore(userDocSnap.data() as User) as User;
                    console.log('User profile loaded:', userData.name ? 'Has name' : 'No name');
                    setUserState(userData);
                } else {
                    // This case can happen for signups right after creation, or if a user exists in Auth but not Firestore for some reason.
                    const newUserProfile = createDefaultUserProfile(firebaseUser);
                    await setDoc(userDocRef, newUserProfile);
                    console.log('New user profile created');
                    setUserState(newUserProfile);
                }
            } else {
                // User is signed out
                setUserState(null);
            }
            setLoading(false);
        });

        // Cleanup subscription on unmount
        return () => unsubscribe();
    }, []);

    const saveUser = async (userToSave: User) => {
        if (userToSave) {
            // Optimistic updates are handled by components calling setUser directly.
            // This function is purely for persistence.
            const sanitizedUser = sanitizeUserForFirestore(userToSave);
            const userDocRef = doc(db, 'users', userToSave.uid);
            await setDoc(userDocRef, sanitizedUser, { merge: true });
        }
    };
    
    // The `setUser` from context is for optimistic updates within components.
    const setUserForOptimisticUpdate = (newUser: User | null) => {
        setUserState(newUser);
    }

    return React.createElement(UserContext.Provider, {
        value: { user, setUser: setUserForOptimisticUpdate, saveUser, loading }
    }, children);
};

export const useUser = () => useContext(UserContext);