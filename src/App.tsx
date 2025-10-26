import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Toaster } from './components/ui/sonner';
import Login from './components/Login';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import NotificationsPanel from './components/NotificationsPanel';
import DashboardGlobal from './components/sections/DashboardGlobal';
import Instituciones from './components/sections/Instituciones';
import Usuarios from './components/sections/Usuarios';
import Tutorias from './components/sections/Tutorias';
import Pagos from './components/sections/Pagos';
import Reportes from './components/sections/Reportes';
import Configuracion from './components/sections/Configuracion';

interface Notification {
  id: number;
  type: 'institution' | 'payment' | 'user';
  title: string;
  message: string;
  time: string;
  read: boolean;
  targetSection?: string;
}

const initialNotifications: Notification[] = [
  {
    id: 1,
    type: 'institution',
    title: 'Nueva institución creada',
    message: 'Universidad Tecnológica de Madrid pendiente de verificación',
    time: 'Hace 5 minutos',
    read: false,
    targetSection: 'instituciones'
  },
  {
    id: 2,
    type: 'payment',
    title: 'Pago confirmado',
    message: 'Pago de $500 confirmado para Cálculo Avanzado I',
    time: 'Hace 15 minutos',
    read: false,
    targetSection: 'pagos'
  },
  {
    id: 3,
    type: 'user',
    title: 'Usuario registrado pendiente',
    message: 'Dr. Carlos Méndez requiere aprobación',
    time: 'Hace 1 hora',
    read: false,
    targetSection: 'usuarios'
  },
  {
    id: 4,
    type: 'institution',
    title: 'Nueva institución creada',
    message: 'Instituto Politécnico Nacional registrado',
    time: 'Hace 2 horas',
    read: true,
    targetSection: 'instituciones'
  },
  {
    id: 5,
    type: 'payment',
    title: 'Pago confirmado',
    message: 'Pago de $350 confirmado para Programación Web',
    time: 'Hace 3 horas',
    read: true,
    targetSection: 'pagos'
  },
];

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeSection, setActiveSection] = useState('dashboard');
  const [showNotifications, setShowNotifications] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>(initialNotifications);
  const sidebarWidth = sidebarCollapsed ? 70 : 240;

  const renderSection = () => {
    switch (activeSection) {
      case 'dashboard':
        return <DashboardGlobal />;
      case 'instituciones':
        return <Instituciones />;
      case 'usuarios':
        return <Usuarios />;
      case 'tutorias':
        return <Tutorias />;
      case 'pagos':
        return <Pagos />;
      case 'reportes':
        return <Reportes />;
      case 'configuracion':
        return <Configuracion />;
      default:
        return <DashboardGlobal />;
    }
  };

  // Show login screen if not authenticated
  if (!isAuthenticated) {
    return (
      <>
        <Login onLogin={() => setIsAuthenticated(true)} />
        <Toaster />
      </>
    );
  }

  // Show dashboard if authenticated
  return (
    <div className="min-h-screen bg-[#f8f9fa]">
      <div className="flex">
        <Sidebar 
          activeSection={activeSection} 
          setActiveSection={setActiveSection}
          isCollapsed={sidebarCollapsed}
          setIsCollapsed={setSidebarCollapsed}
        />
        <motion.div 
          className="flex-1 transition-all duration-300"
          style={{ marginLeft: `${sidebarWidth}px` }}
          animate={{ marginLeft: `${sidebarWidth}px` }}
        >
          <Header 
            showNotifications={showNotifications}
            setShowNotifications={setShowNotifications}
            setActiveSection={setActiveSection}
            sidebarWidth={sidebarWidth}
            onLogout={() => setIsAuthenticated(false)}
            notificationCount={notifications.filter(n => !n.read).length}
          />
          <main className="p-10 mt-20 bg-[#f8f9fa] min-h-screen">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSection}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                {renderSection()}
              </motion.div>
            </AnimatePresence>
          </main>
        </motion.div>
      </div>
      <NotificationsPanel 
        isOpen={showNotifications}
        onClose={() => setShowNotifications(false)}
        setActiveSection={setActiveSection}
        notifications={notifications}
        setNotifications={setNotifications}
      />
      <Toaster />
    </div>
  );
}
