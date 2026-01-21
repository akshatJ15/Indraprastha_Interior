import { createContext, useEffect, useState, ReactNode } from "react";
import { User, onAuthStateChanged, signOut as firebaseSignOut } from "firebase/auth";
import { auth } from "@/config/firebase";

interface AuthContextType {
    currentUser: User | null;
    loading: boolean;
    signOut: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType>({
    currentUser: null,
    loading: true,
    signOut: async () => { },
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Set a timeout to prevent infinite loading
        const timeoutId = setTimeout(() => {
            setLoading(false);
        }, 3000);

        try {
            const unsubscribe = onAuthStateChanged(auth, (user) => {
                setCurrentUser(user);
                setLoading(false);
                clearTimeout(timeoutId);
            });

            return () => {
                unsubscribe();
                clearTimeout(timeoutId);
            };
        } catch (error) {
            console.error("Firebase auth error:", error);
            setLoading(false);
            clearTimeout(timeoutId);
        }
    }, []);

    const signOut = async () => {
        try {
            await firebaseSignOut(auth);
        } catch (error) {
            console.error("Sign out error:", error);
        }
    };

    const value = {
        currentUser,
        loading,
        signOut,
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
};
