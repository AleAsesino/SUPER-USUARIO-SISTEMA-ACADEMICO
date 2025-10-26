import { useState } from 'react';
import { motion } from 'motion/react';
import { FileDown, TrendingUp, Calendar, Star } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Button } from '../ui/button';
import { 
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { toast } from 'sonner@2.0.3';

const rendimientoPorInstitucion = [
  { institucion: 'MIT', promedio: 87 },
  { institucion: 'Harvard', promedio: 92 },
  { institucion: 'Stanford', promedio: 85 },
  { institucion: 'Oxford', promedio: 78 },
  { institucion: 'Cambridge', promedio: 83 },
  { institucion: 'UNAM', promedio: 81 },
];

const inscripcionesMensuales = [
  { mes: 'Ene', inscripciones: 245 },
  { mes: 'Feb', inscripciones: 312 },
  { mes: 'Mar', inscripciones: 289 },
  { mes: 'Abr', inscripciones: 378 },
  { mes: 'May', inscripciones: 425 },
  { mes: 'Jun', inscripciones: 492 },
  { mes: 'Jul', inscripciones: 456 },
  { mes: 'Ago', inscripciones: 523 },
  { mes: 'Sep', inscripciones: 687 },
  { mes: 'Oct', inscripciones: 398 },
];

const distribucionIngresos = [
  { categoria: 'Tutorías Presenciales', value: 185000, color: '#FF8000' },
  { categoria: 'Tutorías Online', value: 210000, color: '#4C1F7A' },
  { categoria: 'Tutorías Híbridas', value: 92500, color: '#219B9D' },
];

const docentesPorArea = [
  { area: 'Ciencias', docentes: 342 },
  { area: 'Ingeniería', docentes: 298 },
  { area: 'Humanidades', docentes: 256 },
  { area: 'Artes', docentes: 187 },
  { area: 'Negocios', docentes: 234 },
  { area: 'Salud', docentes: 226 },
];

const topTutorias = [
  { titulo: 'Cálculo Avanzado I', institucion: 'MIT', calificacion: 4.9, estudiantes: 156, categoria: 'Matemáticas' },
  { titulo: 'Machine Learning Fundamentals', institucion: 'Stanford', calificacion: 4.8, estudiantes: 203, categoria: 'IA' },
  { titulo: 'Programación Web Full Stack', institucion: 'Harvard', calificacion: 4.8, estudiantes: 178, categoria: 'Programación' },
  { titulo: 'Física Cuántica', institucion: 'Cambridge', calificacion: 4.7, estudiantes: 124, categoria: 'Ciencias' },
  { titulo: 'Estructuras de Datos', institucion: 'MIT', calificacion: 4.7, estudiantes: 189, categoria: 'Programación' },
  { titulo: 'Algoritmos Avanzados', institucion: 'Stanford', calificacion: 4.6, estudiantes: 145, categoria: 'Programación' },
  { titulo: 'Análisis Matemático', institucion: 'Oxford', calificacion: 4.5, estudiantes: 132, categoria: 'Matemáticas' },
  { titulo: 'Deep Learning', institucion: 'MIT', calificacion: 4.5, estudiantes: 167, categoria: 'IA' },
];

export default function Reportes() {
  const [tipoReporte, setTipoReporte] = useState('general');
  const [rangoFechas, setRangoFechas] = useState('trimestre');

  const handleExport = (format: string) => {
    toast.success(
      <div className="flex items-center gap-2">
        <FileDown className="w-4 h-4" />
        <span>Archivo exportado exitosamente ✅</span>
      </div>,
      {
        description: `Reporte exportado en formato ${format.toUpperCase()}`,
      }
    );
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
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-[#4C1F7A]">Generación de Reportes</h1>
        <div className="flex gap-3">
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Button 
              variant="outline"
              onClick={() => handleExport('pdf')}
              className="border-[#FF8000] text-[#FF8000] hover:bg-[#FF8000] hover:text-white"
            >
              <FileDown className="w-4 h-4 mr-2" />
              Exportar PDF
            </Button>
          </motion.div>
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Button 
              variant="outline"
              onClick={() => handleExport('csv')}
              className="border-[#4C1F7A] text-[#4C1F7A] hover:bg-[#4C1F7A] hover:text-white"
            >
              <FileDown className="w-4 h-4 mr-2" />
              Exportar CSV
            </Button>
          </motion.div>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Select value={tipoReporte} onValueChange={setTipoReporte}>
          <SelectTrigger>
            <SelectValue placeholder="Tipo de Reporte" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="general">Reporte General</SelectItem>
            <SelectItem value="institucion">Por Institución</SelectItem>
            <SelectItem value="docente">Por Docente</SelectItem>
            <SelectItem value="tutoria">Por Tutoría</SelectItem>
          </SelectContent>
        </Select>

        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-[#FF8000]" />
          <Select value={rangoFechas} onValueChange={setRangoFechas}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="mes">Último Mes</SelectItem>
              <SelectItem value="trimestre">Último Trimestre</SelectItem>
              <SelectItem value="semestre">Último Semestre</SelectItem>
              <SelectItem value="año">Último Año</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Button 
          className="bg-gradient-to-r from-[#FF8000] to-[#FF9933] hover:from-[#FF9933] hover:to-[#FF8000]"
          onClick={() => toast.info('Generando reporte...')}
        >
          Generar Reporte
        </Button>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Rendimiento por Institución */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          whileHover={{ scale: 1.02 }}
        >
          <Card className="shadow-lg hover:shadow-2xl transition-shadow duration-300">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-[#4C1F7A]">
                <TrendingUp className="w-5 h-5 text-[#FF8000]" />
                Rendimiento Promedio por Institución
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={rendimientoPorInstitucion}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EEEEEE" />
                  <XAxis dataKey="institucion" />
                  <YAxis />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'white', 
                      border: '2px solid #FF8000',
                      borderRadius: '12px'
                    }}
                  />
                  <Bar dataKey="promedio" fill="#FF8000" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        {/* Inscripciones Mensuales */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          whileHover={{ scale: 1.02 }}
        >
          <Card className="shadow-lg hover:shadow-2xl transition-shadow duration-300">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-[#4C1F7A]">
                <TrendingUp className="w-5 h-5 text-[#4C1F7A]" />
                Inscripciones Mensuales
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={inscripcionesMensuales}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EEEEEE" />
                  <XAxis dataKey="mes" />
                  <YAxis />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'white', 
                      border: '2px solid #4C1F7A',
                      borderRadius: '12px'
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="inscripciones" 
                    stroke="#4C1F7A" 
                    strokeWidth={3}
                    dot={{ fill: '#4C1F7A', r: 5 }}
                    activeDot={{ r: 8 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        {/* Distribución de Ingresos */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          whileHover={{ scale: 1.02 }}
        >
          <Card className="shadow-lg hover:shadow-2xl transition-shadow duration-300">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-[#4C1F7A]">
                <TrendingUp className="w-5 h-5 text-[#219B9D]" />
                Distribución de Ingresos
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={distribucionIngresos}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ categoria, percent }) => `${categoria}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={90}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {distribucionIngresos.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value: number) => `$${value.toLocaleString()}`}
                    contentStyle={{ 
                      backgroundColor: 'white', 
                      border: '2px solid #219B9D',
                      borderRadius: '12px'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        {/* Docentes por Área */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          whileHover={{ scale: 1.02 }}
        >
          <Card className="shadow-lg hover:shadow-2xl transition-shadow duration-300">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-[#4C1F7A]">
                <TrendingUp className="w-5 h-5 text-[#FF8000]" />
                Docentes por Área
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={docentesPorArea} layout="horizontal">
                  <CartesianGrid strokeDasharray="3 3" stroke="#EEEEEE" />
                  <XAxis type="number" />
                  <YAxis dataKey="area" type="category" width={100} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'white', 
                      border: '2px solid #219B9D',
                      borderRadius: '12px'
                    }}
                  />
                  <Bar dataKey="docentes" fill="#219B9D" radius={[0, 8, 8, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Summary Cards */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="grid grid-cols-1 md:grid-cols-4 gap-4"
      >
        {[
          { title: 'Tasa de Aprobación', value: '87%', color: '#FF8000' },
          { title: 'Satisfacción Estudiantes', value: '4.6/5', color: '#4C1F7A' },
          { title: 'Retención de Docentes', value: '92%', color: '#219B9D' },
          { title: 'Crecimiento Mensual', value: '+15%', color: '#FF8000' },
        ].map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 + index * 0.1 }}
            whileHover={{ scale: 1.05, y: -5 }}
          >
            <Card className="text-center">
              <CardContent className="pt-6">
                <p className="text-sm text-gray-600 mb-2">{stat.title}</p>
                <p className="text-3xl" style={{ color: stat.color }}>
                  {stat.value}
                </p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      {/* Ranking de Tutorías Mejor Calificadas */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
      >
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-[#4C1F7A]">
              <Star className="w-5 h-5 text-[#FFB800]" />
              Ranking: Tutorías Mejor Calificadas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {topTutorias.map((tutoria, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.7 + index * 0.05 }}
                  className="flex items-center gap-4 p-4 rounded-xl bg-gradient-to-r from-[#FFB800]/10 to-transparent hover:from-[#FFB800]/20 transition-all duration-300 group"
                  whileHover={{ scale: 1.02, x: 5 }}
                >
                  <div 
                    className="flex-shrink-0 w-12 h-12 rounded-full bg-gradient-to-br from-[#FFB800] to-[#FF8000] flex items-center justify-center text-white shadow-lg"
                    style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 700 }}
                  >
                    {index + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-[#4C1F7A] truncate" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 600 }}>
                      {tutoria.titulo}
                    </h4>
                    <div className="flex items-center gap-2 mt-1">
                      <p className="text-sm text-gray-600">{tutoria.institucion}</p>
                      <span className="text-gray-400">•</span>
                      <p className="text-sm text-gray-600">{tutoria.estudiantes} estudiantes</p>
                      <span className="text-gray-400">•</span>
                      <span className="text-xs px-2 py-0.5 bg-[#219B9D]/10 text-[#219B9D] rounded">
                        {tutoria.categoria}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    {renderStars(tutoria.calificacion)}
                    <span className="text-sm text-[#FFB800]" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 600 }}>
                      {tutoria.calificacion.toFixed(1)}
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
