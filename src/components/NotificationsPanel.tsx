import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Building2, CreditCard, UserPlus, Bell } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { ScrollArea } from './ui/scroll-area';

interface Notification {
  id: number;
  type: 'institution' | 'payment' | 'user';
  title: string;
  message: string;
  time: string;
  read: boolean;
  targetSection?: string;
}

interface NotificationsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  setActiveSection: (section: string) => void;
  notifications: Notification[];
  setNotifications: (notifications: Notification[]) => void;
}

export default function NotificationsPanel({ isOpen, onClose, setActiveSection, notifications, setNotifications }: NotificationsPanelProps) {

  const handleNotificationClick = (notification: Notification) => {
    if (notification.targetSection) {
      // Redireccionar a la sección
      setActiveSection(notification.targetSection);
      // Cerrar panel
      onClose();
      // Eliminar la notificación después de un pequeño delay
      setTimeout(() => {
        setNotifications(prev => prev.filter(n => n.id !== notification.id));
      }, 300);
    }
  };

  const handleMarkAllRead = () => {
    // Marcar todas como leídas y eliminarlas
    setNotifications([]);
    onClose();
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'institution':
        return <Building2 className="w-5 h-5" />;
      case 'payment':
        return <CreditCard className="w-5 h-5" />;
      case 'user':
        return <UserPlus className="w-5 h-5" />;
      default:
        return <Bell className="w-5 h-5" />;
    }
  };

  const getIconColor = (type: string) => {
    switch (type) {
      case 'institution':
        return '#FF8000';
      case 'payment':
        return '#4C1F7A';
      case 'user':
        return '#219B9D';
      default:
        return '#FF8000';
    }
  };

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
            onClick={onClose}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 h-screen w-96 bg-white shadow-2xl z-50 flex flex-col"
          >
            <div className="p-6 border-b border-gray-200 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Bell className="w-6 h-6 text-[#FF8000]" />
                <h2 className="text-xl text-[#4C1F7A]" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 700 }}>
                  Notificaciones
                </h2>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={onClose}
                className="hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>

            <ScrollArea className="flex-1">
              <div className="p-4 space-y-3">
                {notifications.map((notification, index) => (
                  <motion.div
                    key={notification.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    onClick={() => handleNotificationClick(notification)}
                    className={`p-4 rounded-xl cursor-pointer transition-all duration-300 ${
                      notification.read
                        ? 'bg-gray-50 hover:bg-gray-100' 
                        : 'bg-gradient-to-r from-[#FF8000]/10 to-[#4C1F7A]/10 hover:from-[#FF8000]/20 hover:to-[#4C1F7A]/20'
                    } ${!notification.read && 'border-l-4 border-[#FF8000]'}`}
                    whileHover={{ scale: 1.02, x: -5 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div className="flex gap-3">
                      <div 
                        className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                        style={{ backgroundColor: `${getIconColor(notification.type)}20` }}
                      >
                        <div style={{ color: getIconColor(notification.type) }}>
                          {getIcon(notification.type)}
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <h3 className="font-semibold text-[#4C1F7A]">
                            {notification.title}
                          </h3>
                          {!notification.read && (
                            <Badge className="bg-[#FF8000] text-white text-xs">Nuevo</Badge>
                          )}
                        </div>
                        <p className="text-sm mb-2 text-gray-600">
                          {notification.message}
                        </p>
                        <p className="text-xs text-gray-500">
                          {notification.time}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </ScrollArea>

            <div className="p-4 border-t border-gray-200">
              <Button 
                className="w-full bg-gradient-to-r from-[#FF8000] to-[#FF9933] hover:from-[#FF9933] hover:to-[#FF8000]"
                onClick={handleMarkAllRead}
              >
                Marcar todas como leídas
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
