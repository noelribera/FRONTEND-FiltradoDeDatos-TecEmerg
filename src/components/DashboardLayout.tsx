import { Activity, Thermometer, Layers, Database, LayoutDashboard, LogOut, User } from 'lucide-react';
import { Button } from './ui/button';
import { cn } from './ui/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import { Avatar, AvatarFallback } from './ui/avatar';

type View = 'overview' | 'sound' | 'temperature' | 'underground' | 'sources';

type DashboardLayoutProps = {
  activeView: View;
  onViewChange: (view: View) => void;
  children: React.ReactNode;
  userEmail?: string;
  onLogout?: () => void;
};

export function DashboardLayout({ activeView, onViewChange, children, userEmail, onLogout }: DashboardLayoutProps) {
  const navItems = [
    { id: 'overview' as View, label: 'Vista General', icon: LayoutDashboard },
    { id: 'sound' as View, label: 'Sonido', icon: Activity },
    { id: 'temperature' as View, label: 'Temperatura', icon: Thermometer },
    { id: 'underground' as View, label: 'Soterrados', icon: Layers },
    { id: 'sources' as View, label: 'Fuentes de Datos', icon: Database },
  ];

  const getInitials = (email: string) => {
    return email.charAt(0).toUpperCase();
  };

  return (
    <div className="flex h-screen">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-6 border-b border-gray-200">
          <h1 className="text-gray-900">Monitor de Sensores</h1>
          <p className="text-sm text-gray-500 mt-1">Dashboard en Tiempo Real</p>
        </div>
        
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Button
                key={item.id}
                variant="ghost"
                className={cn(
                  "w-full justify-start",
                  activeView === item.id && "bg-gray-100"
                )}
                onClick={() => onViewChange(item.id)}
              >
                <Icon className="mr-2 h-4 w-4" />
                {item.label}
              </Button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-gray-200 space-y-3">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 bg-green-500 rounded-full animate-pulse" />
            <span className="text-sm text-gray-600">Sistema Activo</span>
          </div>
          
          {userEmail && onLogout && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="w-full justify-start p-2">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="bg-blue-600 text-white">
                        {getInitials(userEmail)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 text-left">
                      <p className="text-sm truncate">{userEmail}</p>
                    </div>
                  </div>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>Mi Cuenta</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                  <User className="mr-2 h-4 w-4" />
                  <span>Perfil</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={onLogout} className="text-red-600">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Cerrar Sesión</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  );
}
