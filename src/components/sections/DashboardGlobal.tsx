// ...existing code...
import { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { Building2, Users, BookOpen, DollarSign, TrendingUp, Calendar, Eye, Star, MessageSquare } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { 
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Badge } from '../ui/badge';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '../ui/sheet';
import CountUp from './CountUp';
import { useAuthAxios } from '../../api/useAuthAxios';
import { DashboardDTO } from '../../types/DashboardDTO';

export default function DashboardGlobal() {
  const token = localStorage.getItem("token");
  const { data, loading, error } = useAuthAxios<DashboardDTO>({
    url: "http://localhost:8080/reporte",
    token: token ?? "",
    method: "GET"
  });

  const [dateRange, setDateRange] = useState<'7dias' | '30dias' | '3meses'>('30dias');
  const [selectedCard, setSelectedCard] = useState<any>(null);

  // Mapear datos del DTO a las estructuras que usan los charts y cards
  const tutoriasPorInstitucion = useMemo(() => {
    if (!data?.cantTutoriaPorInstitucion) {
      return [
        { institucion: 'MIT', tutorias: 45 },
        { institucion: 'Harvard', tutorias: 38 },
        { institucion: 'Stanford', tutorias: 52 },
        { institucion: 'Oxford', tutorias: 31 },
        { institucion: 'Cambridge', tutorias: 42 },
        { institucion: 'UNAM', tutorias: 28 },
      ];
    }
    return data.cantTutoriaPorInstitucion.map(i => ({
      institucion: i.nombreInstitucion,
      tutorias: i.cantidadTutorias,
    }));
  }, [data]);

  const monthNames = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
  const inscripcionesMensuales = useMemo(() => {
    if (!data?.dataMesEstudiantes || data.dataMesEstudiantes.length === 0) {
      return [
        { mes: 'Ene', inscripciones: 35000 },
        { mes: 'Feb', inscripciones: 42000 },
        { mes: 'Mar', inscripciones: 38000 },
        { mes: 'Abr', inscripciones: 51000 },
        { mes: 'May', inscripciones: 48000 },
        { mes: 'Jun', inscripciones: 62000 },
        { mes: 'Jul', inscripciones: 55000 },
        { mes: 'Ago', inscripciones: 68000 },
        { mes: 'Sep', inscripciones: 72000 },
        { mes: 'Oct', inscripciones: 48750 },
      ];
    }
    // ordenar por mes (por si vienen fuera de orden) y mapear a etiquetas
    const sorted = [...data.dataMesEstudiantes].sort((a,b) => a.mes - b.mes || a.anio - b.anio);
    return sorted.map(d => ({
      mes: monthNames[(d.mes - 1) % 12] ?? `M${d.mes}`,
      inscripciones: d.cantidad,
    }));
  }, [data]);

  const tutoriasPorCategoria = useMemo(() => {
    if (!data?.cantTutoriasPorCategoria) {
      return [
        { categoria: 'Matemáticas', value: 85, color: '#FF8000' },
        { categoria: 'Programación', value: 68, color: '#4C1F7A' },
        { categoria: 'Ciencias', value: 54, color: '#219B9D' },
        { categoria: 'Idiomas', value: 42, color: '#FFB800' },
        { categoria: 'Ingeniería', value: 75, color: '#FF8000' },
      ];
    }
    // elegir colores en rotación
    const colors = ['#FF8000', '#4C1F7A', '#219B9D', '#FFB800', '#8B5CF6'];
    return data.cantTutoriasPorCategoria.map((c, idx) => ({
      categoria: c.categoria,
      value: c.cantidadTutorias,
      color: colors[idx % colors.length],
    }));
  }, [data]);

  // Cards construidas a partir del DTO
  const statsCards = useMemo(() => {
    const cantInstituciones = data?.cantInstituciones ?? 0;
    const cantAdmin = data?.cantAdmin ?? 0;
    const cantDocente = data?.cantDocente ?? 0;
    const cantEstudiante = data?.cantEstudiante ?? 0;
    const totalUsuarios = cantAdmin + cantDocente + cantEstudiante;
    const cantTutorias = data?.cantTutorias ?? 0;
    const ingresos = data?.montoTotalPagosFinalizados ?? 0;

    return [
      { title: 'Total Instituciones', value: cantInstituciones, icon: Building2, color: '#FF8000', detail: 'Instituciones activas en el sistema' },
      { title: 'Total Usuarios', value: totalUsuarios, icon: Users, color: '#4C1F7A', detail: 'Usuarios registrados en total' },
      { title: 'Tutorías Activas', value: cantTutorias, icon: BookOpen, color: '#219B9D', detail: 'Tutorías en curso actualmente' },
      { title: 'Ingresos Totales', value: ingresos, icon: DollarSign, color: '#FF8000', prefix: '$', detail: 'Ingresos finalizados' },
      // Los siguientes dos no están en el DTO; mostrar placeholders o información derivada si lo deseas
      { title: 'Promedio de Satisfacción', value: 4.6, icon: Star, color: '#FFB800', suffix: '/5', detail: 'Promedio global de calificaciones (placeholder)', decimals: 1 },
      { title: 'Comentarios Recibidos', value: 0, icon: MessageSquare, color: '#219B9D', detail: 'Total de retroalimentaciones (no provisto en DTO)' },
    ];
  }, [data]);

  const handleCardClick = (stat: any) => {
    setSelectedCard(stat);
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`w-4 h-4 ${
              star <= Math.round(rating)
                ? 'fill-[#FFB800] text-[#FFB800]'
                : 'text-gray-300'
            }`}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-10">
      <div className="flex items-center justify-between pb-6 border-b border-gray-200">
        <h1 className="text-[#4C1F7A] text-3xl" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 700 }}>
          Dashboard Global
        </h1>
        <div className="flex items-center gap-4 px-4 py-2 bg-white rounded-xl shadow-sm border border-gray-100">
          <Calendar className="w-5 h-5 text-[#FF8000]" />
          <Select value={dateRange} onValueChange={(value: any) => setDateRange(value)}>
            <SelectTrigger className="w-52 border-0 focus:ring-0">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7dias">Últimos 7 días</SelectItem>
              <SelectItem value="30dias">Últimos 30 días</SelectItem>
              <SelectItem value="3meses">Últimos 3 meses</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {statsCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
              whileHover={{ scale: 1.05, y: -5 }}
              onClick={() => handleCardClick(stat)}
            >
              <Card className="relative overflow-hidden group cursor-pointer bg-white">
                <div 
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  style={{
                    background: `linear-gradient(135deg, ${stat.color}22 0%, transparent 100%)`
                  }}
                />
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm text-gray-600">
                    {stat.title}
                  </CardTitle>
                  <div 
                    className="p-2 rounded-lg group-hover:scale-110 transition-transform duration-300"
                    style={{ backgroundColor: `${stat.color}20` }}
                  >
                    <Icon className="w-5 h-5" style={{ color: stat.color }} />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl text-[#4C1F7A]">
                    {stat.prefix && <span>{stat.prefix}</span>}
                    <CountUp end={stat.value} duration={2} decimals={stat.decimals} />
                    {stat.suffix && <span className="text-xl text-gray-500">{stat.suffix}</span>}
                  </div>
                  <div className="flex items-center gap-1 mt-2 text-sm text-green-600">
                    <TrendingUp className="w-4 h-4" />
                    <span>+12% vs período anterior</span>
                  </div>
                  <button className="mt-3 text-xs text-[#FF8000] flex items-center gap-1 hover:gap-2 transition-all">
                    <Eye className="w-3 h-3" />
                    Ver detalles
                  </button>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Charts Section - Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Bar Chart - Tutorías por Institución */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="bg-white">
            <CardHeader>
              <CardTitle className="text-[#4C1F7A]">
                Tutorías por Institución
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={tutoriasPorInstitucion}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EEEEEE" />
                  <XAxis dataKey="institucion" stroke="#666" />
                  <YAxis stroke="#666" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'white', 
                      border: '2px solid #FF8000',
                      borderRadius: '12px'
                    }}
                  />
                  <Bar dataKey="tutorias" fill="#FF8000" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        {/* Line Chart - Inscripciones Mensuales */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card className="bg-white">
            <CardHeader>
              <CardTitle className="text-[#4C1F7A]">
                Estudiantes registrados mensualmente
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={inscripcionesMensuales}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EEEEEE" />
                  <XAxis dataKey="mes" stroke="#666" />
                  <YAxis stroke="#666" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'white', 
                      border: '2px solid #219B9D',
                      borderRadius: '12px'
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="inscripciones" 
                    stroke="#219B9D" 
                    strokeWidth={3}
                    dot={{ fill: '#219B9D', r: 5 }}
                    activeDot={{ r: 8 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Charts Section - Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Pie Chart - Distribución de Usuarios */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <Card className="bg-white">
            <CardHeader>
              <CardTitle className="text-[#4C1F7A]">
                Distribución de Roles de Usuario
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={[
                      { rol: 'Estudiantes', value: data ? data.cantEstudiante : 6234, color: '#FF8000' },
                      { rol: 'Docentes', value: data ? data.cantDocente : 1543, color: '#4C1F7A' },
                      { rol: 'Admins', value: data ? data.cantAdmin : 770, color: '#219B9D' },
                    ]}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ rol, percent }) => `${rol}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {(data ? [
                      { rol: 'Estudiantes', value: data.cantEstudiante, color: '#FF8000' },
                      { rol: 'Docentes', value: data.cantDocente, color: '#4C1F7A' },
                      { rol: 'Admins', value: data.cantAdmin, color: '#219B9D' },
                    ] : [{},{},{}]).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color || ['#FF8000','#4C1F7A','#219B9D'][index]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ 
                    backgroundColor: 'white',
                    borderRadius: '12px'
                  }} />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        {/* Donut Chart - Tutorías por Categoría */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          <Card className="bg-white">
            <CardHeader>
              <CardTitle className="text-[#4C1F7A]">
                Distribución de Tutorías por Categoría
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={tutoriasPorCategoria}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    labelLine={false}
                    label={({ categoria, percent }) => `${categoria}: ${(percent * 100).toFixed(0)}%`}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {tutoriasPorCategoria.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ 
                    backgroundColor: 'white',
                    borderRadius: '12px'
                  }} />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Detail Sheet */}
      <Sheet open={selectedCard !== null} onOpenChange={() => setSelectedCard(null)}>
        <SheetContent>
          {selectedCard && (
            <>
              <SheetHeader>
                <SheetTitle className="text-[#4C1F7A]">
                  {selectedCard.title}
                </SheetTitle>
              </SheetHeader>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 space-y-4"
              >
                <div className="text-center p-8 rounded-xl bg-gradient-to-br from-[#FF8000]/20 to-[#4C1F7A]/20">
                  <p className="text-5xl text-[#4C1F7A]">
                    {selectedCard.prefix}{selectedCard.value.toLocaleString()}{selectedCard.suffix}
                  </p>
                </div>
                <p className="text-center text-gray-600">
                  {selectedCard.detail}
                </p>
              </motion.div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
// ...existing code...