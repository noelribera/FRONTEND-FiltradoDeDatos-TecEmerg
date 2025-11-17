/*import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '../lib/supabaseClient';

interface User {
  id: string;
  email: string;
  name?: string;
  role?: string;
}
interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (email: string, password: string, name: string) => Promise<boolean>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Verificar sesión inicial
    const checkInitialSession = async () => {
      try {
        console.log('🔄 Verificando sesión inicial...');
        const { data: { session }, error } = await supabase.auth.getSession();
        
        if (error) {
          console.error('Error al verificar sesión:', error);
        }

        if (session?.user) {
          console.log('✅ Usuario encontrado en sesión:', session.user.email);
          setUser({
            id: session.user.id,
            email: session.user.email!,
            name: (session.user.user_metadata?.name as string) || 'Usuario'
          });
        } else {
          console.log('ℹ️ No hay usuario autenticado');
        }
      } catch (error) {
        console.error('Error inesperado al cargar sesión:', error);
      } finally {
        setIsLoading(false);
      }
    };

    checkInitialSession();

    // Listener para cambios de autenticación en tiempo real
    console.log('🔌 Suscribiéndose a cambios de autenticación...');
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        console.log(`🔐 Evento de auth: ${event}`);
        
        if (event === 'SIGNED_IN' && session?.user) {
          setUser({
            id: session.user.id,
            email: session.user.email!,
            name: (session.user.user_metadata?.name as string) || 'Usuario'
          });
          setIsLoading(false);
          console.log('✅ Usuario logueado:', session.user.email);
        } else if (event === 'SIGNED_OUT') {
          setUser(null);
          setIsLoading(false);
          console.log('👋 Usuario deslogueado');
        } else if (event === 'USER_UPDATED' && session?.user) {
          setUser({
            id: session.user.id,
            email: session.user.email!,
            name: (session.user.user_metadata?.name as string) || 'Usuario'
          });
        }
      }
    );

    // Cleanup
    return () => {
      console.log('🧹 Limpiando suscripción de auth...');
      subscription.unsubscribe();
    };
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      setIsLoading(true);
      console.log('🔐 Intentando login para:', email);
      
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });

      if (error) {
        console.error('❌ Error en login:', error.message);
        alert(`Error al iniciar sesión: ${error.message}`);
        return false;
      }

      if (data.user) {
        console.log('✅ Login exitoso:', data.user.email);
        setUser({
          id: data.user.id,
          email: data.user.email!,
          name: (data.user.user_metadata?.name as string) || 'Usuario'
        });
        return true;
      }

      console.error('❌ No se pudo obtener el usuario después del login');
      return false;
    } catch (error) {
      console.error('❌ Error inesperado en login:', error);
      alert('Error inesperado al iniciar sesión');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (email: string, password: string, name: string): Promise<boolean> => {
    try {
      setIsLoading(true);
      console.log('📝 Intentando registro para:', email);
      
      // Verificar formato de email
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        alert('Por favor ingresa un email válido');
        return false;
      }

      if (password.length < 6) {
        alert('La contraseña debe tener al menos 6 caracteres');
        return false;
      }

      const { data, error } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password,
        options: {
          data: {
            name: name.trim()
          }
        },
      });

      if (error) {
        console.error('❌ Error en registro:', error.message);
        if (error.message.includes('already exists')) {
          alert('Este email ya está registrado');
        } else {
          alert(`Error al registrarse: ${error.message}`);
        }
        return false;
      }

      if (data.user) {
        console.log('✅ Registro exitoso, esperando confirmación...');
        alert('Registro exitoso. Revisa tu email para confirmar la cuenta.');
        
        // Intentar auto-login si la confirmación es automática (modo dev)
        const { error: loginError } = await supabase.auth.signInWithPassword({
          email: email.trim().toLowerCase(),
          password,
        });

        if (loginError && !loginError.message.includes('must be confirmed')) {
          console.error('Error en auto-login después de registro:', loginError);
        }

        setUser({
          id: data.user.id,
          email: data.user.email!,
          name: name.trim()
        });
        return true;
      }

      return false;
    } catch (error) {
      console.error('❌ Error inesperado en registro:', error);
      alert('Error inesperado al registrarse');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      setIsLoading(true);
      console.log('🚪 Cerrando sesión...');
      
      const { error } = await supabase.auth.signOut();
      
      if (error) {
        console.error('Error al cerrar sesión:', error);
        alert(`Error al cerrar sesión: ${error.message}`);
      } else {
        console.log('✅ Sesión cerrada exitosamente');
      }
      
      setUser(null);
    } catch (error) {
      console.error('Error inesperado al cerrar sesión:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const value: AuthContextType = {
    user,
    login,
    register,
    logout,
    isLoading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider');
  }
  return context;
}
*/



import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '../lib/supabaseClient';

interface User {
  id: string;
  email: string;
  name?: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (email: string, password: string, name: string) => Promise<boolean>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Verificar sesión inicial
    const checkInitialSession = async () => {
      try {
        console.log('🔄 Verificando sesión inicial...');
        const { data: { session }, error } = await supabase.auth.getSession();
        
        if (error) {
          console.error('Error al verificar sesión:', error);
        }

        if (session?.user) {
          console.log('✅ Usuario encontrado en sesión:', session.user.email);
          setUser({
            id: session.user.id,
            email: session.user.email!,
            name: (session.user.user_metadata?.name as string) || 'Usuario'
          });
        } else {
          console.log('ℹ️ No hay usuario autenticado');
        }
      } catch (error) {
        console.error('Error inesperado al cargar sesión:', error);
      } finally {
        setIsLoading(false);
      }
    };

    checkInitialSession();

    // Listener para cambios de autenticación en tiempo real
    console.log('🔌 Suscribiéndose a cambios de autenticación...');
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        console.log(`🔐 Evento de auth: ${event}`);
        
        if (event === 'SIGNED_IN' && session?.user) {
          setUser({
            id: session.user.id,
            email: session.user.email!,
            name: (session.user.user_metadata?.name as string) || 'Usuario'
          });
          setIsLoading(false);
          console.log('✅ Usuario logueado:', session.user.email);
        } else if (event === 'SIGNED_OUT') {
          setUser(null);
          setIsLoading(false);
          console.log('👋 Usuario deslogueado');
        } else if (event === 'USER_UPDATED' && session?.user) {
          setUser({
            id: session.user.id,
            email: session.user.email!,
            name: (session.user.user_metadata?.name as string) || 'Usuario'
          });
        }
      }
    );

    // Cleanup
    return () => {
      console.log('🧹 Limpiando suscripción de auth...');
      subscription.unsubscribe();
    };
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      setIsLoading(true);
      console.log('🔐 Intentando login para:', email);
      
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });

      if (error) {
        console.error('❌ Error en login:', error.message);
        alert(`Error al iniciar sesión: ${error.message}`);
        return false;
      }

      if (data.user) {
        console.log('✅ Login exitoso:', data.user.email);
        setUser({
          id: data.user.id,
          email: data.user.email!,
          name: (data.user.user_metadata?.name as string) || 'Usuario'
        });
        return true;
      }

      console.error('❌ No se pudo obtener el usuario después del login');
      return false;
    } catch (error) {
      console.error('❌ Error inesperado en login:', error);
      alert('Error inesperado al iniciar sesión');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (email: string, password: string, name: string): Promise<boolean> => {
    try {
      setIsLoading(true);
      console.log('📝 Intentando registro para:', email);
      
      // Verificar formato de email
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        alert('Por favor ingresa un email válido');
        return false;
      }

      if (password.length < 6) {
        alert('La contraseña debe tener al menos 6 caracteres');
        return false;
      }

      const { data, error } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password,
        options: {
          data: {
            name: name.trim()
          }
        },
      });

      if (error) {
        console.error('❌ Error en registro:', error.message);
        if (error.message.includes('already exists')) {
          alert('Este email ya está registrado');
        } else {
          alert(`Error al registrarse: ${error.message}`);
        }
        return false;
      }

      if (data.user) {
        console.log('✅ Registro exitoso, esperando confirmación...');
        alert('Registro exitoso. Revisa tu email para confirmar la cuenta.');
        
        // Intentar auto-login si la confirmación es automática (modo dev)
        const { error: loginError } = await supabase.auth.signInWithPassword({
          email: email.trim().toLowerCase(),
          password,
        });

        if (loginError && !loginError.message.includes('must be confirmed')) {
          console.error('Error en auto-login después de registro:', loginError);
        }

        setUser({
          id: data.user.id,
          email: data.user.email!,
          name: name.trim()
        });
        return true;
      }

      return false;
    } catch (error) {
      console.error('❌ Error inesperado en registro:', error);
      alert('Error inesperado al registrarse');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      setIsLoading(true);
      console.log('🚪 Cerrando sesión...');
      
      const { error } = await supabase.auth.signOut();
      
      if (error) {
        console.error('Error al cerrar sesión:', error);
        alert(`Error al cerrar sesión: ${error.message}`);
      } else {
        console.log('✅ Sesión cerrada exitosamente');
      }
      
      setUser(null);
    } catch (error) {
      console.error('Error inesperado al cerrar sesión:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const value: AuthContextType = {
    user,
    login,
    register,
    logout,
    isLoading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider');
  }
  return context;
}