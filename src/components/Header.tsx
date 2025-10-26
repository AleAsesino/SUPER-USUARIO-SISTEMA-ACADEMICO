import { useState } from 'react';
import { motion } from 'motion/react';
import { Bell, LogOut, User, Search, Settings } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { toast } from 'sonner@2.0.3';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';

import { PerfilDTO } from '../types/PerfilDTO';
import { useAuthAxios } from '../api/useAuthAxios';

interface HeaderProps {
  showNotifications: boolean;
  setShowNotifications: (value: boolean) => void;
  setActiveSection: (section: string) => void;
  sidebarWidth: number;
  onLogout: () => void;
  notificationCount: number;
}

export default function Header({ showNotifications, setShowNotifications, setActiveSection, sidebarWidth, onLogout, notificationCount }: HeaderProps) {
  const token = localStorage.getItem("token");
  if(token == null){
    onLogout();
  }
  const { data, loading, error } = useAuthAxios<PerfilDTO>({
    url: "http://localhost:8080/sistema/perfil",
    token: token??"",
    method: "GET"
    
  });


  if (error?.response?.status === 401 || error?.response?.status === 403) {
    onLogout();
  }


  const [searchTerm, setSearchTerm] = useState('');

  const handleLogout = () => {
    toast.success('Sesión cerrada exitosamente');
    localStorage.clear();
    setTimeout(() => {
      onLogout();
    }, 500);
  };

  const handleSearch = () => {
    if (searchTerm.trim()) {
      toast.info(`Buscando: ${searchTerm}`);
      // Aquí podrías implementar la lógica de búsqueda real
    }
  };




  return (
    <motion.header 
      className="fixed top-0 right-0 h-20 bg-white shadow-md z-40"
      style={{ left: `${sidebarWidth}px` }}
      animate={{ left: `${sidebarWidth}px` }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
    >
      <div className="h-full px-5 flex items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-xl text-[#4C1F7A]"
            style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 700 }}
          >
            Panel de Control
          </motion.div>
        </div>

        <div className="flex-1 max-w-2xl">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-[#219B9D]" />
            <Input
              placeholder="Buscar instituciones, usuarios, tutorías..."
              className="pl-10 pr-10 bg-gray-50 border-gray-200 focus:border-[#FF8000] focus:ring-[#FF8000]/20"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
            {searchTerm && (
              <button
                onClick={handleSearch}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-[#FF8000] hover:text-[#FF9933] transition-colors"
              >
                <Search className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-4">
          <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
            <Button 
              variant="ghost" 
              size="icon" 
              className="relative hover:bg-[#FF8000]/10"
              onClick={() => setShowNotifications(!showNotifications)}
            >
              <Bell className="w-5 h-5 text-[#219B9D]" />
              {notificationCount > 0 && (
                <Badge className="absolute -top-1 -right-1 bg-[#FF8000] text-white w-5 h-5 rounded-full flex items-center justify-center p-0 text-xs animate-pulse">
                  {notificationCount}
                </Badge>
              )}
            </Button>
          </motion.div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button variant="ghost" className="flex items-center gap-3 hover:bg-[#FF8000]/10">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#FF8000] to-[#4C1F7A] flex items-center justify-center shadow-md">
                    <img
                      src={data?.urlImage || "/default-avatar.png"} // ruta o variable de imagen
                      alt="Perfil"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="text-left">
                    <p className="text-sm text-gray-900" style={{ fontFamily: 'Inter, sans-serif', fontWeight: 600 }}>
                      {data?.nombre}
                    </p>
                    <p className="text-xs text-gray-500">
                      {data?.email}
                    </p>
                  </div>
                </Button>
              </motion.div>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuItem onClick={() => setActiveSection('configuracion')}>
                <Settings className="w-4 h-4 mr-2 text-[#219B9D]" />
                Configuración
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout} className="text-red-600">
                <LogOut className="w-4 h-4 mr-2" />
                Cerrar Sesión
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </motion.header>
  );
}
