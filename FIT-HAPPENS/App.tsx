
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

const AuthGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { user, loading } = useUser();

    console.log('AuthGuard - loading:', loading, 'user:', user ? 'exists' : 'null', 'name:', user?.name);

    if (loading) {
        return <div className="h-screen w-screen flex items-center justify-center"><div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-accent-1"></div></div>;
    }

    if (!user) {
        console.log('AuthGuard - redirecting to /auth');
        return <Navigate to="/auth" replace />;
    }

    if (!user.name) {
        console.log('AuthGuard - redirecting to /onboarding');
        return <Navigate to="/onboarding" replace />;
    }

    console.log('AuthGuard - allowing access');
    return <>{children}</>;
};

const GuestGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { user, loading } = useUser();
    
    if (loading) {
       return <div className="h-screen w-screen flex items-center justify-center"><div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-accent-1"></div></div>;
    }
    
    if (user) {
        return <Navigate to="/dashboard" replace />;
    }
    
    return <>{children}</>
}


const OnboardingGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { user, loading } = useUser();
    
    console.log('OnboardingGuard - loading:', loading, 'user:', user ? 'exists' : 'null', 'name:', user?.name);
    
    if (loading) {
       return <div className="h-screen w-screen flex items-center justify-center"><div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-accent-1"></div></div>;
    }
    
    if (!user) {
        console.log('OnboardingGuard - redirecting to /auth');
        return <Navigate to="/auth" replace />;
    }
    
    console.log('OnboardingGuard - allowing access to onboarding');
    return <>{children}</>
}


const AppRoutes: React.FC = () => (
    <Routes>
        <Route path="/auth" element={<GuestGuard><AuthPage /></GuestGuard>} />
        <Route path="/onboarding" element={<OnboardingGuard><OnboardingPage /></OnboardingGuard>} />
        
        <Route path="/dashboard" element={<AuthGuard><Layout><DashboardPage /></Layout></AuthGuard>} />
        <Route path="/fitness" element={<AuthGuard><Layout><FitnessPage /></Layout></AuthGuard>} />
        <Route path="/braingym" element={<AuthGuard><Layout><BrainGymPage /></Layout></AuthGuard>} />
        <Route path="/meditation" element={<AuthGuard><Layout><MeditationPage /></Layout></AuthGuard>} />
        <Route path="/profile" element={<AuthGuard><Layout><ProfilePage /></Layout></AuthGuard>} />

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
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