import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import AuthPage from './pages/AuthPage';
import OnboardingPage from './pages/OnboardingPage';
import DashboardPage from './pages/DashboardPage';
import FitnessPage from './pages/FitnessPage';
import BrainGymPage from './pages/BrainGymPage';
import MeditationPage from './pages/MeditationPage';
import ProfilePage from './pages/ProfilePage';
import { useUser, UserProvider } from './services/user';

// Loading spinner component
const LoadingSpinner: React.FC = () => (
    <div className="h-screen w-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-accent-1"></div>
    </div>
);

// Guard for authenticated routes (requires login and completed onboarding)
const AuthGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { user, loading } = useUser();

    if (loading) {
        return <LoadingSpinner />;
    }

    if (!user) {
        return <Navigate to="/auth" replace />;
    }

    if (!user.name || user.name.trim() === '') {
        return <Navigate to="/onboarding" replace />;
    }

    return <>{children}</>;
};

// Guard for guest routes (redirects if already logged in)
const GuestGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { user, loading } = useUser();
    
    if (loading) {
        return <LoadingSpinner />;
    }
    
    if (user) {
        // If user is logged in but hasn't completed onboarding, redirect to onboarding
        if (!user.name || user.name.trim() === '') {
            return <Navigate to="/onboarding" replace />;
        }
        // Otherwise redirect to dashboard
        return <Navigate to="/dashboard" replace />;
    }
    
    return <>{children}</>;
};

// Guard for onboarding route (requires login, allows access even if onboarding is complete)
const OnboardingGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { user, loading } = useUser();
    
    if (loading) {
        return <LoadingSpinner />;
    }
    
    if (!user) {
        return <Navigate to="/auth" replace />;
    }
    
    // Allow authenticated users to access onboarding regardless of completion status
    // This allows users to update their onboarding information if needed
    return <>{children}</>;
};

// Default redirect handler - intelligently redirects based on auth state
const DefaultRedirect: React.FC = () => {
    const { user, loading } = useUser();
    
    if (loading) {
        return <LoadingSpinner />;
    }
    
    if (!user) {
        return <Navigate to="/auth" replace />;
    }
    
    if (!user.name || user.name.trim() === '') {
        return <Navigate to="/onboarding" replace />;
    }
    
    return <Navigate to="/dashboard" replace />;
};

const AppRoutes: React.FC = () => (
    <Routes>
        <Route path="/auth" element={<GuestGuard><AuthPage /></GuestGuard>} />
        <Route path="/onboarding" element={<OnboardingGuard><OnboardingPage /></OnboardingGuard>} />
        
        <Route path="/dashboard" element={<AuthGuard><Layout><DashboardPage /></Layout></AuthGuard>} />
        <Route path="/fitness" element={<AuthGuard><Layout><FitnessPage /></Layout></AuthGuard>} />
        <Route path="/braingym" element={<AuthGuard><Layout><BrainGymPage /></Layout></AuthGuard>} />
        <Route path="/meditation" element={<AuthGuard><Layout><MeditationPage /></Layout></AuthGuard>} />
        <Route path="/profile" element={<AuthGuard><Layout><ProfilePage /></Layout></AuthGuard>} />

        <Route path="*" element={<DefaultRedirect />} />
    </Routes>
);

const App: React.FC = () => {
    return (
        <UserProvider>
            <HashRouter>
                <AppRoutes />
            </HashRouter>
        </UserProvider>
    );
};

export default App;