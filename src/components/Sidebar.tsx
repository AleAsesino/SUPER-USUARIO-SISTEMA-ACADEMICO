import { motion, AnimatePresence } from 'motion/react';
import { Home, Building2, Users, BookOpen, CreditCard, BarChart3, Settings, ChevronLeft, ChevronRight } from 'lucide-react';
import { ScrollArea } from './ui/scroll-area';

interface SidebarProps {
  activeSection: string;
  setActiveSection: (section: string) => void;
  isCollapsed: boolean;
  setIsCollapsed: (value: boolean) => void;
}

const menuItems = [
  { id: 'dashboard', label: 'Dashboard Global', icon: Home },
  { id: 'instituciones', label: 'Instituciones', icon: Building2 },
  { id: 'usuarios', label: 'Usuarios', icon: Users },
  { id: 'tutorias', label: 'Tutorías', icon: BookOpen },
  { id: 'pagos', label: 'Pagos', icon: CreditCard },
  { id: 'reportes', label: 'Reportes', icon: BarChart3 },
  { id: 'configuracion', label: 'Configuración', icon: Settings },
];

export default function Sidebar({ activeSection, setActiveSection, isCollapsed, setIsCollapsed }: SidebarProps) {
  return (
    <motion.div 
      animate={{ width: isCollapsed ? '70px' : '240px' }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className="fixed left-0 top-0 h-screen bg-gradient-to-b from-[#4C1F7A] via-[#6B2FA9] to-[#4C1F7A] shadow-2xl z-50"
    >
      <div className="p-6 border-b border-white/10 flex items-center justify-between h-20">
        <AnimatePresence mode="wait">
          {!isCollapsed && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="flex items-center gap-3"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FF8000] to-[#FF9933] flex items-center justify-center shadow-lg">
                <span className="text-white text-xl" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 700 }}>L</span>
              </div>
              <h1 
                className="text-white"
                style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 700, fontSize: '1.1rem' }}
              >
                LUMEN SPHERE
              </h1>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute -right-3 top-24 w-7 h-7 rounded-full bg-gradient-to-r from-[#FF8000] to-[#FF9933] text-white flex items-center justify-center shadow-lg hover:scale-110 transition-transform z-10"
      >
        {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
      </button>

      <ScrollArea className="h-[calc(100vh-80px)]">
        <nav className="p-6 space-y-3">
          {menuItems.map((item, index) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            
            return (
              <motion.button
                key={item.id}
                onClick={() => setActiveSection(item.id)}
                className={`w-full flex items-center gap-4 px-5 py-4 rounded-xl transition-all duration-300 ${
                  isActive 
                    ? 'bg-gradient-to-r from-[#FF8000] to-[#FF9933] text-white shadow-lg shadow-[#FF8000]/50' 
                    : 'text-white/80 hover:bg-white/10 hover:text-white'
                } ${!isActive && 'hover:shadow-md hover:shadow-white/10'}`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.02, x: isCollapsed ? 0 : 5 }}
                whileTap={{ scale: 0.98 }}
                title={isCollapsed ? item.label : undefined}
              >
                <Icon 
                  className={`w-5 h-5 flex-shrink-0 ${isActive ? 'drop-shadow-[0_0_8px_rgba(255,255,255,0.9)]' : ''}`}
                  style={{ color: isActive ? '#fff' : 'rgba(255,255,255,0.8)' }}
                />
                <AnimatePresence mode="wait">
                  {!isCollapsed && (
                    <motion.span
                      initial={{ opacity: 0, width: 0 }}
                      animate={{ opacity: 1, width: 'auto' }}
                      exit={{ opacity: 0, width: 0 }}
                      transition={{ duration: 0.2 }}
                      style={{ fontFamily: 'Inter, sans-serif', fontWeight: isActive ? 600 : 400 }}
                      className="whitespace-nowrap"
                    >
                      {item.label}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
            );
          })}
        </nav>
      </ScrollArea>
    </motion.div>
  );
}
