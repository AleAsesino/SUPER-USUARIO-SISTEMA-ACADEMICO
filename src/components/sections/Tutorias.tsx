// ...existing code...
import { useState } from 'react';
import { motion } from 'motion/react';
import { Filter, Clock, Paperclip, TrendingUp, Users, Calendar, Video, MapPin, Star, MessageSquare, BookOpen, FileText, Activity, Building2, UserCircle, Tag, Globe, CalendarCheck, CalendarClock, CalendarPlus, UserCheck } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '../ui/sheet';
import { Progress } from '../ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { toast } from 'sonner@2.0.3';
import { ImageWithFallback } from '../figma/ImageWithFallback';
import { Input } from '../ui/input';
import { TutoriaDTO } from '../../types/TutoriaDTO';
import { useAuthAxios } from '../../api/useAuthAxios';


export default function Tutorias() {
  const token = localStorage.getItem("token");
  const { data, loading, error } = useAuthAxios<TutoriaDTO[]>({
    url: "http://localhost:8080/administracion-tutoria-sistema/info?page=0&size=10",
    token: token ?? "",
    method: "GET"
  });

  // Convertir datos recibidos en arreglo seguro
  const tutorias: TutoriaDTO[] = data ?? [];

  const [filtroInstitucion, setFiltroInstitucion] = useState('todas');
  const [filtroModalidad, setFiltroModalidad] = useState('todas');
  const [filtroCategoria, setFiltroCategoria] = useState('todas');
  const [filtroEstado, setFiltroEstado] = useState('todas');
  const [selectedTutoria, setSelectedTutoria] = useState<TutoriaDTO | null>(null);
  
  // Filtros para retroalimentaciones (no provistos por el DTO básico pero se mantienen)
  const [filtroCalificacion, setFiltroCalificacion] = useState('todas');
  const [filtroFecha, setFiltroFecha] = useState('');

  // Filtrado basado en el DTO recibido (nombres de campos del TutoriaDTO)
  const filteredTutorias = tutorias.filter(tutoria => {
    const matchesInstitucion = filtroInstitucion === 'todas' || tutoria.nombreInstitucion === filtroInstitucion;
    const matchesModalidad = filtroModalidad === 'todas' || tutoria.modalidad === filtroModalidad;
    const matchesCategoria = filtroCategoria === 'todas' || tutoria.categoria === filtroCategoria;
    const matchesEstado = filtroEstado === 'todas' || tutoria.estado === filtroEstado;
    return matchesInstitucion && matchesModalidad && matchesCategoria && matchesEstado;
  });

  // En el DTO básico no existen retroalimentaciones; dejar array vacío si no están
  const filteredRetroalimentaciones: any[] = []; // mantener estructura para la UI si más adelante se extiende el DTO

  const handleViewTutoria = (tutoria: TutoriaDTO) => {
    setSelectedTutoria(tutoria);
    setFiltroCalificacion('todas');
    setFiltroFecha('');
  };

  const renderStars = (rating: number | null | undefined, size: 'sm' | 'md' = 'md') => {
    const starSize = size === 'sm' ? 'w-4 h-4' : 'w-5 h-5';
    const ratingRounded = rating ? Math.round(rating) : 0;
    return (
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`${starSize} ${
              star <= ratingRounded
                ? 'fill-[#FFB800] text-[#FFB800]'
                : 'text-gray-300'
            }`}
          />
        ))}
      </div>
    );
  };

  // Si el DTO se amplía para incluir retroalimentaciones, ajustar esta función
  const getStarDistribution = () => {
    return [
      { estrellas: 5, cantidad: 0 },
      { estrellas: 4, cantidad: 0 },
      { estrellas: 3, cantidad: 0 },
      { estrellas: 2, cantidad: 0 },
      { estrellas: 1, cantidad: 0 },
    ];
  };

  return (
    <div className="space-y-10">
      <div className="flex items-center justify-between pb-6 border-b border-gray-200">
        <h1 className="text-[#4C1F7A] text-3xl" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 700 }}>
          Tutorías Globales
        </h1>
        <div className="flex items-center gap-3 px-5 py-3 bg-white rounded-xl shadow-sm border border-gray-100">
          <Filter className="w-5 h-5 text-[#FF8000]" />
          <span className="text-gray-700">Filtros Activos</span>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <Select value={filtroInstitucion} onValueChange={setFiltroInstitucion}>
          <SelectTrigger className="focus:border-[#FF8000] focus:ring-[#FF8000]/20">
            <SelectValue placeholder="Filtrar por Institución" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todas">Todas las instituciones</SelectItem>
            {/* Opciones estáticas; se pueden poblar dinámicamente con tutorias.map */}
            <SelectItem value="MIT">MIT</SelectItem>
            <SelectItem value="Harvard">Harvard</SelectItem>
            <SelectItem value="Stanford">Stanford</SelectItem>
          </SelectContent>
        </Select>

        <Select value={filtroModalidad} onValueChange={setFiltroModalidad}>
          <SelectTrigger className="focus:border-[#FF8000] focus:ring-[#FF8000]/20">
            <SelectValue placeholder="Filtrar por Modalidad" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todas">Todas las modalidades</SelectItem>
            <SelectItem value="PRESENCIAL">Presencial</SelectItem>
            <SelectItem value="VIRTUAL">Online</SelectItem>
            <SelectItem value="HÍBRIDA">Híbrida</SelectItem>
          </SelectContent>
        </Select>

        <Select value={filtroCategoria} onValueChange={setFiltroCategoria}>
          <SelectTrigger className="focus:border-[#FF8000] focus:ring-[#FF8000]/20">
            <SelectValue placeholder="Filtrar por Categoría" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todas">Todas las categorías</SelectItem>
            <SelectItem value="Matemáticas">Matemáticas</SelectItem>
            <SelectItem value="Programación">Programación</SelectItem>
            <SelectItem value="Inteligencia Artificial">Inteligencia Artificial</SelectItem>
            <SelectItem value="Ciencias">Ciencias</SelectItem>
            <SelectItem value="Idiomas">Idiomas</SelectItem>
          </SelectContent>
        </Select>

        <Select value={filtroEstado} onValueChange={setFiltroEstado}>
          <SelectTrigger className="focus:border-[#FF8000] focus:ring-[#FF8000]/20">
            <SelectValue placeholder="Filtrar por Estado" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todas">Todos los estados</SelectItem>
            <SelectItem value="Activa">Activa</SelectItem>
            <SelectItem value="Finalizada">Finalizada</SelectItem>
            <SelectItem value="DISPONIBLE">DISPONIBLE</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-xl shadow-lg overflow-hidden"
      >
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-gradient-to-r from-[#FF8000]/10 to-[#219B9D]/10">
                <TableHead>Título</TableHead>
                <TableHead>Institución</TableHead>
                <TableHead>Docente</TableHead>
                <TableHead>Categoría</TableHead>
                <TableHead>Fechas</TableHead>
                <TableHead>Modalidad</TableHead>
                <TableHead>Inscritos</TableHead>
                <TableHead>Promedio ★</TableHead>
                <TableHead>Estado</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTutorias.map((tutoria, index) => (
                <motion.tr
                  key={tutoria.idTutoria}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ 
                    scale: 1.005,
                    boxShadow: '0 4px 20px rgba(33, 155, 157, 0.15)',
                    borderLeft: '4px solid #219B9D'
                  }}
                  className="cursor-pointer transition-all duration-300"
                  onClick={() => handleViewTutoria(tutoria)}
                >
                  <TableCell className="text-[#4C1F7A]">{tutoria.nombreTutoria}</TableCell>
                  <TableCell>{tutoria.nombreInstitucion}</TableCell>
                  <TableCell>{tutoria.nombreDocente || "Sin docente"} {tutoria.apellidoPaterno} {tutoria.apellidoMaterno}</TableCell>
                  <TableCell>
                    <Badge className="bg-[#219B9D]/10 text-[#219B9D] hover:bg-[#219B9D]/20">
                      {tutoria.categoria}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm">
                    {tutoria.fechaInicio.substring(0,10)} - {tutoria.fechaFinalizacion.substring(0,10)}
                  </TableCell>
                  <TableCell>
                    <Badge 
                      className={
                        tutoria.modalidad?.toUpperCase() === 'PRESENCIAL' 
                          ? 'bg-blue-100 text-blue-700 hover:bg-blue-100' 
                          : tutoria.modalidad?.toUpperCase() === 'VIRTUAL'
                          ? 'bg-green-100 text-green-700 hover:bg-green-100'
                          : 'bg-purple-100 text-purple-700 hover:bg-purple-100'
                      }
                    >
                      {tutoria.modalidad}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-[#219B9D]" />
                      <span>{tutoria.cantActualInscritos}/{tutoria.cantMaxInscritos}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 fill-[#FFB800] text-[#FFB800]" />
                        <span className="text-[#FFB800]" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 600 }}>
                          {/* El DTO básico no trae calificación promedio; mostrar N/A */}
                          N/A
                        </span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge 
                      className={
                        tutoria.estado === 'DISPONIBLE' || tutoria.estado === 'Activa' 
                          ? 'bg-green-100 text-green-700 hover:bg-green-100' 
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-100'
                      }
                    >
                      {tutoria.estado}
                    </Badge>
                  </TableCell>
                </motion.tr>
              ))}
            </TableBody>
          </Table>
        </div>
      </motion.div>

      {/* Detail Sheet */}
      <Sheet open={selectedTutoria !== null} onOpenChange={() => setSelectedTutoria(null)}>
        <SheetContent className="w-[33.33vw] max-w-none overflow-hidden p-0 bg-gray-50/50">
          {selectedTutoria && (
            <div className="h-full flex flex-col">
              {/* Header */}
              <div className="bg-gradient-to-br from-[#4C1F7A] via-[#5D298F] to-[#6B2FA9] px-8 py-4 shadow-xl relative overflow-hidden">
                <SheetHeader className="relative z-10">
                  <SheetTitle className="text-white flex items-center gap-3" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 700, fontSize: '1.5rem' }}>
                    <div className="w-12 h-12 rounded-xl bg-white/15 backdrop-blur-md flex items-center justify-center shadow-lg border border-white/20">
                      <BookOpen className="w-6 h-6 text-white" />
                    </div>
                    Detalles de Tutoría
                  </SheetTitle>
                </SheetHeader>
              </div>

              <div className="flex-1 overflow-y-auto px-8 py-7 space-y-6 bg-white">
                {/* Información básica (según TutoriaDTO) */}
                <div className="space-y-4">
                  <div>
                    <h2 className="text-[#4C1F7A] mb-3 leading-tight" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 700, fontSize: '1.5rem' }}>
                      {selectedTutoria.nombreTutoria}
                    </h2>
                    <div className="flex items-center gap-3 mb-4">
                      {renderStars(undefined, 'sm')}
                      <span className="text-gray-600 text-sm">
                        Datos adicionales (calificación, retroalimentaciones, módulos) no incluidos en el DTO básico.
                      </span>
                    </div>
                  </div>
                  
                  <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                    <p className="text-sm text-gray-700 leading-relaxed">
                      Institución: <strong className="text-[#4C1F7A]">{selectedTutoria.nombreInstitucion}</strong>
                    </p>
                    <p className="text-sm text-gray-700 leading-relaxed mt-2">
                      Docente: <strong className="text-[#4C1F7A]">{selectedTutoria.nombreDocente} {selectedTutoria.apellidoPaterno} {selectedTutoria.apellidoMaterno}</strong>
                    </p>
                  </div>

                  <div className="bg-white border border-[#4C1F7A]/20 p-5 rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-200">
                    <div className="flex items-center gap-3 mb-5 pb-4 border-b border-gray-100">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#4C1F7A] to-[#6B2FA9] flex items-center justify-center shadow-md">
                        <BookOpen className="w-5 h-5 text-white" />
                      </div>
                      <h3 className="text-[#4C1F7A]" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 700, fontSize: '1rem' }}>
                        Información General
                      </h3>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="space-y-1">
                        <p className="text-xs text-gray-500">Categoría</p>
                        <div className="pl-6">
                          <Badge className="bg-[#219B9D]/15 hover:bg-[#219B9D]/25 text-[#219B9D] border border-[#219B9D]/30" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 600 }}>
                            {selectedTutoria.categoria}
                          </Badge>
                        </div>
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs text-gray-500">Modalidad</p>
                        <div className="pl-6">
                          <Badge className="bg-purple-100 text-purple-700 border border-purple-200" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 600 }}>
                            {selectedTutoria.modalidad}
                          </Badge>
                        </div>
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs text-gray-500">Fechas</p>
                        <p className="text-[#4C1F7A] pl-6" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 600 }}>
                          {selectedTutoria.fechaInicio.substring(0,10)} — {selectedTutoria.fechaFinalizacion.substring(0,10)}
                        </p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs text-gray-500">Cupo (Inscritos/Máximo)</p>
                        <div className="pl-6">
                          <span className="text-[#4C1F7A] font-mono text-sm">
                            {selectedTutoria.cantActualInscritos} / {selectedTutoria.cantMaxInscritos}
                          </span>
                        </div>
                      </div>
                      <div className="space-y-1 col-span-2">
                        <p className="text-xs text-gray-500">Estado</p>
                        <div className="pl-6">
                          <Badge className="bg-gray-100 text-gray-700 border border-gray-200" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 600 }}>
                            {selectedTutoria.estado}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Tabs simplificados porque el DTO actual es básico */}
                <div className="bg-white border border-gray-200 p-1 rounded-2xl shadow-sm">
                  <Tabs defaultValue="info" className="w-full">
                    <TabsList className="grid w-full grid-cols-3 gap-2 bg-gray-50 p-1.5 rounded-xl">
                      <TabsTrigger value="info" className="text-xs data-[state=active]:bg-[#FF8000] data-[state=active]:text-white data-[state=active]:shadow-md transition-all duration-200 rounded-lg" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 600 }}>
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Fechas</span>
                        </div>
                      </TabsTrigger>
                      <TabsTrigger value="materiales" className="text-xs data-[state=active]:bg-[#FF8000] data-[state=active]:text-white data-[state=active]:shadow-md transition-all duration-200 rounded-lg" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 600 }}>
                        <div className="flex items-center gap-1.5">
                          <FileText className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Materiales</span>
                        </div>
                      </TabsTrigger>
                      <TabsTrigger value="retro" className="text-xs data-[state=active]:bg-[#FF8000] data-[state=active]:text-white data-[state=active]:shadow-md transition-all duration-200 rounded-lg" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 600 }}>
                        <div className="flex items-center gap-1.5">
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Valoraciones</span>
                        </div>
                      </TabsTrigger>
                    </TabsList>

                    <TabsContent value="info" className="space-y-3 mt-5">
                      <div className="p-4 bg-white border border-gray-200 rounded-xl text-sm text-gray-600">
                        Datos de fechas y estado mostrados arriba. Para más detalles en tiempo de ejecución, extender el TutoriaDTO y la respuesta del API.
                      </div>
                    </TabsContent>

                    <TabsContent value="materiales" className="space-y-3 mt-5">
                      <div className="p-4 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-600">
                        Materiales no proporcionados en el DTO actual.
                      </div>
                    </TabsContent>

                    <TabsContent value="retro" className="space-y-3 mt-5">
                      <div className="p-4 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-600">
                        Retroalimentaciones no proporcionadas en el DTO actual.
                      </div>
                    </TabsContent>
                  </Tabs>
                </div>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
// ...existing code...