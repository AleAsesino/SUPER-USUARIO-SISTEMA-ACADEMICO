import { useState,useEffect } from 'react';
import { motion } from 'motion/react';
import { Mail, Lock, Eye, EyeOff, ArrowRight, Sparkles } from 'lucide-react';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Label } from './ui/label';
import { toast } from 'sonner@2.0.3';

import { useAxios } from '../api/useAxios';
import { useAuthAxios } from '../api/useAuthAxios';


import { LoginDTO } from '../types/LoginDTO';
interface LoginProps {
  onLogin: () => void;
}

export default function Login({ onLogin }: LoginProps) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      setIsLoggedIn(true);
      onLogin();
    }
  }, []);


  


  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const loginDTO:LoginDTO = { 
    gmail: email, 
    contraseña: password 
  }

  const {data, loading, error,fetchData} = useAxios<LoginDTO>({
    url: "http://localhost:8080/sistema/login",
    method: "POST",
    body: loginDTO,
    manual: true
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !password) {
      toast.error('Por favor completa todos los campos');
      return;
    }

    setIsLoading(true);

    try {
      // Ejecutamos fetchData manualmente
      const response = await fetchData();

      if (response) {
        const { token, usuario } = response; // ajusta según tu backend
        localStorage.setItem("token", token);
        localStorage.setItem("usuario", JSON.stringify(usuario));

        toast.success('¡Bienvenido a LUMEN SPHERA!');
        onLogin();
      } else {
        toast.error('Error al iniciar sesión');
      }
    } catch (err: any) {
      toast.error(err.response?.data?.mensaje || 'Error en el login');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full relative overflow-hidden flex items-center justify-center">
      {/* Animated Gradient Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#4C1F7A] via-[#219B9D] to-[#FF8000]">
        <div className="absolute inset-0 bg-gradient-to-tr from-[#FF8000]/20 via-transparent to-[#4C1F7A]/20"></div>
      </div>

      {/* Animated Orbs */}
      <motion.div
        className="absolute top-20 left-20 w-72 h-72 bg-[#FF8000]/30 rounded-full blur-3xl"
        animate={{
          x: [0, 50, 0],
          y: [0, 30, 0],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />
      <motion.div
        className="absolute bottom-20 right-20 w-96 h-96 bg-[#4C1F7A]/30 rounded-full blur-3xl"
        animate={{
          x: [0, -50, 0],
          y: [0, -30, 0],
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />
      <motion.div
        className="absolute top-1/2 left-1/2 w-64 h-64 bg-[#219B9D]/20 rounded-full blur-3xl"
        animate={{
          x: [-128, -100, -128],
          y: [-128, -150, -128],
        }}
        transition={{
          duration: 12,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />

      {/* Login Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-md mx-4"
      >
        <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-10 border border-white/20">
          {/* Logo/Title Section */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-center mb-10"
          >
            <div className="flex items-center justify-center mb-4">
              <motion.div
                animate={{
                  rotate: [0, 360],
                }}
                transition={{
                  duration: 20,
                  repeat: Infinity,
                  ease: "linear"
                }}
                className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#FF8000] via-[#4C1F7A] to-[#219B9D] flex items-center justify-center shadow-lg"
              >
                <Sparkles className="w-8 h-8 text-white" />
              </motion.div>
            </div>
            <h1 
              className="text-[#4C1F7A] text-3xl mb-2" 
              style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 700 }}
            >
              LUMEN SPHERA
            </h1>
            <p className="text-gray-600" style={{ fontFamily: 'Inter, sans-serif' }}>
              Panel de Superadministrador
            </p>
          </motion.div>

          {/* Welcome Message */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mb-8"
          >
            <div className="px-4 py-3 bg-gradient-to-r from-[#FF8000]/10 to-[#4C1F7A]/10 rounded-xl border border-[#FF8000]/20">
              <p className="text-sm text-gray-700 text-center">
                Bienvenido de nuevo. Ingresa tus credenciales para continuar.
              </p>
            </div>
          </motion.div>

          {/* Login Form */}
          <motion.form
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            onSubmit={handleSubmit}
            className="space-y-6"
          >
            {/* Email Field */}
            <div className="space-y-2">
              <Label htmlFor="email" className="text-gray-700 flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#219B9D]" />
                Correo Electrónico
              </Label>
              <div className="relative">
                <Input
                  id="email"
                  type="email"
                  placeholder="admin@lumensphera.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-4 pr-4 py-6 text-base border-2 border-gray-200 focus:border-[#FF8000] focus:ring-[#FF8000]/20 rounded-xl transition-all"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-2">
              <Label htmlFor="password" className="text-gray-700 flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#219B9D]" />
                Contraseña
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-4 pr-12 py-6 text-base border-2 border-gray-200 focus:border-[#FF8000] focus:ring-[#FF8000]/20 rounded-xl transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>


            {/* Login Button */}
            <Button
              type="submit"
              disabled={isLoading}
              className="w-full py-6 text-base bg-gradient-to-r from-[#FF8000] to-[#FF9933] hover:from-[#FF9933] hover:to-[#FF8000] shadow-lg shadow-[#FF8000]/30 rounded-xl transition-all duration-300 hover:shadow-xl hover:shadow-[#FF8000]/40 hover:scale-[1.02]"
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                  />
                  Iniciando sesión...
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  Iniciar Sesión
                  <ArrowRight className="w-5 h-5" />
                </div>
              )}
            </Button>
          </motion.form>

          {/* Footer Info */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="mt-8 text-center"
          >
            <p className="text-xs text-gray-500">
              Sistema de gestión de tutorías universitarias
            </p>
            <p className="text-xs text-gray-400 mt-1">
              © 2025 LUMEN SPHERA. Todos los derechos reservados.
            </p>
          </motion.div>

          {/* Demo Credentials */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="mt-6 p-4 bg-gradient-to-r from-[#219B9D]/10 to-[#4C1F7A]/10 rounded-xl border border-[#219B9D]/20"
          >
            <p className="text-xs text-gray-600 text-center mb-2" style={{ fontWeight: 600 }}>
              Demo - Cualquier credencial es válida
            </p>
            <div className="text-xs text-gray-500 space-y-1">
              <p className="text-center">Email: admin@lumensphera.com</p>
              <p className="text-center">Contraseña: admin123</p>
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* Floating Particles */}
      {[...Array(20)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-2 h-2 bg-white/20 rounded-full"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
          }}
          animate={{
            y: [0, -30, 0],
            opacity: [0.2, 0.5, 0.2],
          }}
          transition={{
            duration: 3 + Math.random() * 2,
            repeat: Infinity,
            delay: Math.random() * 2,
          }}
        />
      ))}
    </div>
  );
}
