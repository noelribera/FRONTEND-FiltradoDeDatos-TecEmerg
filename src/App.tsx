import { useState, useEffect } from 'react';
import { DashboardLayout } from './components/DashboardLayout';
import { DataSourceManager } from './components/DataSourceManager';
import { SoundDashboard } from './components/SoundDashboard';
import { TemperatureDashboard } from './components/TemperatureDashboard';
import { UndergroundDashboard } from './components/UndergroundDashboard';
import { OverviewDashboard } from './components/OverviewDashboard';
import { LoginForm } from './components/LoginForm';
import { Toaster } from './components/ui/sonner';
import { createClient } from './utils/supabase/client';
import { projectId, publicAnonKey } from './utils/supabase/info';
import { toast } from 'sonner';

export type DataSource = {
  id: string;
  name: string;
  url?: string;
  type: 'csv' | 'json';
  category: 'sound' | 'temperature' | 'underground';
  lastUpdate?: Date;
  isFile?: boolean;
  fileData?: any[];
};

export type SensorData = {
  timestamp: string;
  value: number;
  [key: string]: any;
};

export type UserSession = {
  accessToken: string;
  userId: string;
  email: string;
};

function App() {
  const [session, setSession] = useState<UserSession | null>(null);
  const [isLoadingSession, setIsLoadingSession] = useState(true);
  const [activeView, setActiveView] = useState<'overview' | 'sound' | 'temperature' | 'underground' | 'sources'>('overview');
  const [dataSources, setDataSources] = useState<DataSource[]>([]);

  // Check for existing session on mount
  useEffect(() => {
    checkSession();
  }, []);

  // Load data sources when user is authenticated
  useEffect(() => {
    if (session) {
      loadDataSources();
    }
  }, [session]);

  // Save data sources to Supabase when they change
  useEffect(() => {
    if (session && dataSources.length > 0) {
      saveDataSources();
    }
  }, [dataSources]);

  const checkSession = async () => {
    try {
      const supabase = createClient();
      const { data: { session: existingSession }, error } = await supabase.auth.getSession();
      
      if (error) throw error;

      if (existingSession) {
        setSession({
          accessToken: existingSession.access_token,
          userId: existingSession.user.id,
          email: existingSession.user.email || '',
        });
      }
    } catch (error) {
      console.error('Error checking session:', error);
    } finally {
      setIsLoadingSession(false);
    }
  };

  const loadDataSources = async () => {
    if (!session) return;

    try {
      const response = await fetch(
        `https://erwtzsrfpnrbppbbujlw.supabase.co/functions/v1/make-server-aa6bd2ec/datasources`,
        {
          headers: {
            'Authorization': `Bearer ${session.accessToken}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        if (data.dataSources && data.dataSources.length > 0) {
          setDataSources(data.dataSources);
        } else {
          // Set default data sources for new users
          setDataSources([
            {
              id: '1',
              name: 'Sensor Sonido Principal',
              url: 'https://raw.githubusercontent.com/plotly/datasets/master/api_docs/mt_bruno_elevation.csv',
              type: 'csv',
              category: 'sound'
            },
            {
              id: '2',
              name: 'Sensores Temperatura',
              url: 'https://api.github.com/repos/microsoft/vscode/commits',
              type: 'json',
              category: 'temperature'
            },
            {
              id: '3',
              name: 'Sensores Soterrados',
              url: 'https://api.github.com/repos/facebook/react/commits',
              type: 'json',
              category: 'underground'
            }
          ]);
        }
      }
    } catch (error) {
      console.error('Error loading data sources:', error);
      toast.error('Error al cargar fuentes de datos');
    }
  };

  const saveDataSources = async () => {
    if (!session) return;

    try {
      // Filter out file data to avoid storing large objects
      const dataSourcesToSave = dataSources.map(ds => ({
        ...ds,
        fileData: undefined, // Don't store file data in DB
      }));

      await fetch(
        `https://erwtzsrfpnrbppbbujlw.supabase.co/functions/v1/make-server-aa6bd2ec/datasources`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${session.accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ dataSources: dataSourcesToSave }),
        }
      );
    } catch (error) {
      console.error('Error saving data sources:', error);
    }
  };

  const handleLogin = (accessToken: string, userId: string, email: string) => {
    setSession({ accessToken, userId, email });
  };

  const handleLogout = async () => {
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      setSession(null);
      setDataSources([]);
      toast.success('Sesión cerrada correctamente');
    } catch (error) {
      console.error('Error logging out:', error);
      toast.error('Error al cerrar sesión');
    }
  };

  // Show loading spinner while checking session
  if (isLoadingSession) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando...</p>
        </div>
      </div>
    );
  }

  // Show login form if not authenticated
  if (!session) {
    return (
      <>
        <LoginForm onLogin={handleLogin} />
        <Toaster />
      </>
    );
  }

  // Show dashboard if authenticated
  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardLayout 
        activeView={activeView} 
        onViewChange={setActiveView}
        userEmail={session.email}
        onLogout={handleLogout}
      >
        {activeView === 'overview' && (
          <OverviewDashboard dataSources={dataSources} />
        )}
        {activeView === 'sound' && (
          <SoundDashboard dataSources={dataSources.filter(ds => ds.category === 'sound')} />
        )}
        {activeView === 'temperature' && (
          <TemperatureDashboard dataSources={dataSources.filter(ds => ds.category === 'temperature')} />
        )}
        {activeView === 'underground' && (
          <UndergroundDashboard dataSources={dataSources.filter(ds => ds.category === 'underground')} />
        )}
        {activeView === 'sources' && (
          <DataSourceManager 
            dataSources={dataSources} 
            onDataSourcesChange={setDataSources}
          />
        )}
      </DashboardLayout>
      <Toaster />
    </div>
  );
}

export default App;
