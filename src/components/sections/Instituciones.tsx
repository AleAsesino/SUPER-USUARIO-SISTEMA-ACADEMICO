import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Edit, Eye, Trash2, Building2, Globe, Mail, Phone, MapPin, Users, BookOpen, GraduationCap, FileText, Loader2, AlertTriangle, Box } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '../ui/sheet';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../ui/alert-dialog';
import { ImageWithFallback } from '../figma/ImageWithFallback';

import { InstitucionDTO } from '../../types/InstitucionDTO';
import { useAuthAxios } from '../../api/useAuthAxios';

export default function Instituciones() {
  const token = localStorage.getItem("token");

  // Hook para traer la lista de instituciones desde el backend
  const { data, loading, error } = useAuthAxios<InstitucionDTO[]>({
    url: "http://localhost:8080/administracion-institucion-sistema?page=0&size=10",
    token: token ?? "",
    method: "GET"
  });

  // Estado local para manipular la lista (permite actualizar después de un PUT)
  const [instituciones, setInstituciones] = useState<InstitucionDTO[]>(data ?? []);
  useEffect(() => {
    if (data) setInstituciones(data);
  }, [data]);

  // Estado de selección y modo (ver / editar)
  const [selectedInst, setSelectedInst] = useState<InstitucionDTO | null>(null);
  const [viewMode, setViewMode] = useState<'view' | 'edit'>('view');
  const [deleteDialog, setDeleteDialog] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  // Form control para edición
  const [formValues, setFormValues] = useState<Partial<InstitucionDTO> | null>(null);

  // Sincronizar formValues cuando se abre el editor
  useEffect(() => {
    if (selectedInst && viewMode === 'edit') {
      setFormValues({ ...selectedInst });
    }
  }, [selectedInst, viewMode]);

  // --- Handlers (acciones por componente) ---
  // Acción: abrir card (modo ver)
  const handleCardClick = (inst: InstitucionDTO) => {
    setSelectedInst(inst);
    setViewMode('view');
  };

  // Acción: ver detalles (invocado desde botón "Ver")
  const handleView = (inst: InstitucionDTO) => {
    setSelectedInst(inst);
    setViewMode('view');
  };

  // Acción: editar (invocado desde botón "Editar")
  const handleEdit = (inst: InstitucionDTO) => {
    setSelectedInst(inst);
    setViewMode('edit');
  };

  // Acción: desactivar/inactivar institución (confirmación en dialog)
  const handleDelete = (id: number) => {
    // Aquí puedes llamar al endpoint DELETE/PATCH si corresponde.
    toast.success(`Institución desactivada exitosamente (ID: ${id})`);
    setDeleteDialog(null);
    // Actualizar UI local: marcar como inactiva
    setInstituciones(prev => prev.map(i => i.idInstitucion === id ? { ...i, estado: false } : i));
    if (selectedInst?.idInstitucion === id) {
      setSelectedInst(prev => prev ? { ...prev, estado: false } : prev);
    }
  };

  // Acción: guardar cambios de edición -> PUT al backend, backend devuelve el DTO actualizado
  const handleSaveEdit = async () => {
    if (!formValues || !formValues.idInstitucion) {
      toast.error('Datos incompletos');
      return;
    }
    setSaving(true);
    try {
      const resp = await fetch("http://localhost:8080/administracion-institucion-sistema", {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify(formValues),
      });

      if (!resp.ok) {
        const txt = await resp.text();
        throw new Error(txt || 'Error al actualizar institución');
      }

      const updated: InstitucionDTO = await resp.json();

      // Reemplazar en lista local con el DTO actualizado que envía el backend
      setInstituciones(prev => prev.map(i => i.idInstitucion === updated.idInstitucion ? updated : i));

      // Actualizar selected y volver a modo view
      setSelectedInst(updated);
      setViewMode('view');
      toast.success('Institución actualizada exitosamente');
    } catch (err: any) {
      console.error(err);
      toast.error(`No se pudo actualizar: ${err?.message ?? err}`);
    } finally {
      setSaving(false);
    }
  };

  // --- Estados de carga y error ---
  if (loading) {
    return (
      <div className="flex items-center justify-center h-96 text-[#4C1F7A]">
        <Loader2 className="w-8 h-8 animate-spin mr-3" />
        <p className="text-xl font-semibold">Cargando instituciones...</p>
      </div>
    );
  }

  if (error || !instituciones) {
    return (
      <div className="flex flex-col items-center justify-center h-96 p-8 bg-red-50 border border-red-200 rounded-xl text-red-700">
        <AlertTriangle className="w-8 h-8 mb-3" />
        <p className="text-xl font-semibold mb-2">Error al cargar las instituciones</p>
        <p className="text-sm text-center">No se pudieron obtener los datos. Por favor, verifica la conexión o el token de autenticación.</p>
      </div>
    );
  }

  if (instituciones.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-96 p-8 bg-blue-50 border border-blue-200 rounded-xl text-blue-700">
        <Building2 className="w-8 h-8 mb-3" />
        <p className="text-xl font-semibold mb-2">No hay instituciones registradas</p>
        <p className="text-sm text-center">Puedes registrar una nueva institución con un administrador institucional.</p>
      </div>
    );
  }

  // ----------------------------------------------------------------------
  // RENDER PRINCIPAL
  // Comentarios por componente y acciones:
  // - Card: muestra resumen; onClick en la card abre detalle (handleCardClick)
  // - Overlay decorativo usa pointer-events-none para no bloquear clicks en botones hijos
  // - Botones "Ver", "Editar" y "Borrar" detienen propagación (stopPropagation) y ejecutan su acción
  // ----------------------------------------------------------------------
  return (
    <div className="space-y-10">
      <div className="flex items-center justify-between pb-6 border-b border-gray-200">
        <h1 className="text-[#4C1F7A] text-3xl" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 700 }}>
          Gestión de Instituciones
        </h1>
        <div className="px-5 py-3 rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 text-sm text-blue-700 flex items-center gap-3 shadow-sm border border-blue-100">
          <Building2 className="w-5 h-5 flex-shrink-0" />
          <span>💡 Las instituciones se crean con administradores institucionales registrados</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {instituciones.map((inst, index) => (
          <motion.div
            key={inst.idInstitucion}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.05 }}
            whileHover={{
              scale: 1.03,
              y: -8,
              boxShadow: '0 20px 40px rgba(33, 155, 157, 0.12)'
            }}
            onClick={() => handleCardClick(inst)} // Acción: abrir detalle al click en la card
          >
            <Card className="h-full relative overflow-hidden group cursor-pointer">
              {/* Overlay decorativo: pointer-events-none para no bloquear los botones internos */}
              <div className="absolute inset-0 bg-gradient-to-br from-[#219B9D]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

              {/* Imagen / cabecera de la card */}
              <div className="relative h-48 overflow-hidden">
                <ImageWithFallback
                  src={inst.urlImage}
                  alt={inst.nombre}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute top-3 right-3 bg-[#FF8000] text-white px-3 py-1 rounded-full text-xs flex items-center gap-1">
                  <BookOpen className="w-3 h-3" />
                  {inst.cantidadCursosDispo || 0} tutorías
                </div>
              </div>

              <CardHeader>
                <CardTitle className="text-lg text-[#4C1F7A] group-hover:text-[#FF8000] transition-colors duration-300">
                  {inst.nombre}
                </CardTitle>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <MapPin className="w-4 h-4 text-[#219B9D]" />
                  <span>{inst.ciudad || "—"}, {inst.pais}</span>
                </div>
              </CardHeader>

              <CardContent className="space-y-5 pt-4">
                {/* Contacto */}
                <div className="space-y-3 text-sm">
                  <div className="flex items-center gap-2 text-gray-600">
                    <Mail className="w-4 h-4 text-[#219B9D]" />
                    <span className="truncate">{inst.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600">
                    <Phone className="w-4 h-4 text-[#219B9D]" />
                    <span>{inst.telefono || "—"}</span>
                  </div>
                </div>

                <div className="border-t border-gray-100"></div>

                {/* Indicadores */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="px-3 py-2 rounded-lg text-center bg-gradient-to-br from-[#FF8000]/10 to-[#FF8000]/5 border border-[#FF8000]/20">
                    <div className="flex items-center justify-center gap-1 mb-1">
                      <GraduationCap className="w-3 h-3 text-[#FF8000]" />
                      <p className="text-xs text-gray-500">Idioma</p>
                    </div>
                    <p className="text-lg text-[#FF8000]">{inst.idiomaBase || '—'}</p>
                  </div>
                  <div className="px-3 py-2 rounded-lg text-center bg-gradient-to-br from-[#4C1F7A]/10 to-[#4C1F7A]/5 border border-[#4C1F7A]/20">
                    <div className="flex items-center justify-center gap-1 mb-1">
                      <Users className="w-3 h-3 text-[#4C1F7A]" />
                      <p className="text-xs text-gray-500">Estado</p>
                    </div>
                    <p className="text-lg text-[#4C1F7A]">{inst.estado ? 'Activa' : 'Inactiva'}</p>
                  </div>
                </div>

                <div className="border-t border-gray-100"></div>

                {/* Botones de acción (cada botón detiene la propagación para no disparar el click de la card) */}
                <div className="flex gap-3">
                  {/* Acción: Ver - abre el sheet en modo view */}
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1 hover:bg-[#219B9D] hover:text-white hover:border-[#219B9D] transition-all duration-300"
                    onClick={(e) => { e.stopPropagation(); handleView(inst); }} // acción: ver
                  >
                    <Eye className="w-3 h-3 mr-1" />
                    Ver
                  </Button>

                  {/* Acción: Editar - abre el sheet en modo edit */}
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1 hover:bg-[#FF8000] hover:text-white hover:border-[#FF8000] transition-all duration-300"
                    onClick={(e) => { e.stopPropagation(); handleEdit(inst); }} // acción: editar
                  >
                    <Edit className="w-3 h-3 mr-1" />
                    Editar
                  </Button>

                  {/* Acción: Borrar/Desactivar - abre confirm dialog */}
                  <Button
                    size="sm"
                    variant="outline"
                    className="hover:bg-red-500 hover:text-white hover:border-red-500 transition-all duration-300"
                    onClick={(e) => { e.stopPropagation(); setDeleteDialog(inst.idInstitucion); }} // acción: desactivar/borrar
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Hoja lateral: detalle / edición */}
      <Sheet open={selectedInst !== null} onOpenChange={() => setSelectedInst(null)}>
        <SheetContent className="w-[33.33vw] max-w-none overflow-hidden p-0 bg-gray-50/50">
          {selectedInst && (
            <div className="h-full flex flex-col">
              <div className="bg-gradient-to-br from-[#4C1F7A] via-[#5D298F] to-[#6B2FA9] px-8 py-4 shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16"></div>
                <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full -ml-12 -mb-12"></div>

                <SheetHeader className="relative z-10">
                  <SheetTitle className="text-white flex items-center gap-3" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 700, fontSize: '1.5rem' }}>
                    <div className="w-12 h-12 rounded-xl bg-white/15 backdrop-blur-md flex items-center justify-center shadow-lg border border-white/20">
                      <Building2 className="w-6 h-6 text-white" />
                    </div>
                    {viewMode === 'view' ? 'Detalles de Institución' : 'Editar Institución'}
                  </SheetTitle>
                </SheetHeader>
              </div>

              <motion.div
                key={selectedInst.idInstitucion + viewMode}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex-1 overflow-y-auto px-8 py-7 space-y-6 bg-white"
              >
                <div className="relative h-56 rounded-2xl overflow-hidden shadow-lg ring-1 ring-black/5">
                  <ImageWithFallback
                    src={selectedInst.urlImage}
                    alt={selectedInst.nombre}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                  <div className="absolute bottom-5 left-5 right-5">
                    <h2 className="text-white leading-tight" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 700, fontSize: '1.5rem' }}>
                      {selectedInst.nombre}
                    </h2>
                    <div className="flex items-center gap-2 mt-2">
                      <MapPin className="w-4 h-4 text-white/90" />
                      <p className="text-white/90 text-sm">{selectedInst.ciudad}, {selectedInst.pais}</p>
                    </div>
                  </div>
                </div>

                {viewMode === 'view' ? (
                  // --- MODO VIEW: muestra datos (no editables) ---
                  <div className="space-y-6">
                    <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#4C1F7A] to-[#6B2FA9] flex items-center justify-center">
                          <FileText className="w-4 h-4 text-white" />
                        </div>
                        <h4 className="text-[#4C1F7A]" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 700, fontSize: '1rem' }}>
                          Descripción
                        </h4>
                      </div>
                      <p className="text-sm text-gray-700 leading-relaxed pl-10">{selectedInst.descripcion}</p>
                    </div>

                    <div className="bg-white border border-[#219B9D]/20 p-5 rounded-2xl shadow-sm">
                      <div className="flex items-center gap-3 mb-5 pb-4 border-b border-gray-100">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#219B9D] to-[#1A8284] flex items-center justify-center shadow-md">
                          <MapPin className="w-5 h-5 text-white" />
                        </div>
                        <h3 className="text-[#4C1F7A]" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 700, fontSize: '1rem' }}>
                          Ubicación
                        </h3>
                      </div>
                      <div className="space-y-4 text-sm">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <MapPin className="w-4 h-4 text-[#219B9D]" />
                              <p className="text-xs text-gray-500">Ciudad</p>
                            </div>
                            <p className="text-[#4C1F7A] pl-6" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 600 }}>
                              {selectedInst.ciudad}
                            </p>
                          </div>
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <Globe className="w-4 h-4 text-[#219B9D]" />
                              <p className="text-xs text-gray-500">País</p>
                            </div>
                            <p className="text-[#4C1F7A] pl-6" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 600 }}>
                              {selectedInst.pais}
                            </p>
                          </div>
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <Building2 className="w-4 h-4 text-[#219B9D]" />
                            <p className="text-xs text-gray-500">Dirección Completa</p>
                          </div>
                          <p className="text-[#4C1F7A] pl-6" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 600 }}>
                            {selectedInst.direccion || '—'}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="bg-white border border-[#FF8000]/20 p-5 rounded-2xl shadow-sm">
                      <div className="flex items-center gap-3 mb-5 pb-4 border-b border-gray-100">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FF8000] to-[#FF9933] flex items-center justify-center shadow-md">
                          <Mail className="w-5 h-5 text-white" />
                        </div>
                        <h3 className="text-[#4C1F7A]" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 700, fontSize: '1rem' }}>
                          Información de Contacto
                        </h3>
                      </div>
                      <div className="grid grid-cols-1 gap-4 text-sm">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <Mail className="w-4 h-4 text-[#219B9D]" />
                            <p className="text-xs text-gray-500">Correo de Contacto</p>
                          </div>
                          <p className="text-[#4C1F7A] pl-6" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 600 }}>
                            {selectedInst.email}
                          </p>
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <Phone className="w-4 h-4 text-[#219B9D]" />
                            <p className="text-xs text-gray-500">Teléfono</p>
                          </div>
                          <p className="text-[#4C1F7A] pl-6" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 600 }}>
                            {selectedInst.telefono || '—'}
                          </p>
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <Globe className="w-4 h-4 text-[#219B9D]" />
                            <p className="text-xs text-gray-500">Sitio Web</p>
                          </div>
                          <a
                            href={selectedInst.website}
                            className="text-[#FF8000] hover:text-[#FF9933] hover:underline transition-colors pl-6"
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 600 }}
                          >
                            {selectedInst.website} →
                          </a>
                        </div>
                      </div>
                    </div>

                



                    <div className="bg-white border border-[#FF8000]/20 p-5 rounded-2xl shadow-sm">
                      <div className="flex items-center gap-3 mb-5 pb-4 border-b border-gray-100">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FF8000] to-[#FF9933] flex items-center justify-center shadow-md">
                          <Box className="w-5 h-5 text-white" />
                        </div>
                        <h3 className="text-[#4C1F7A]" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 700, fontSize: '1rem' }}>
                          Información de Sistema
                        </h3>
                      </div>
                      <div className="grid grid-cols-1 gap-4 text-sm">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            
                            <p className="text-xs text-gray-500">Idioma base</p>
                          </div>
                          <p className="text-[#4C1F7A] pl-6" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 600 }}>
                            {selectedInst.idiomaBase || '—'}
                          </p>
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            
                            <p className="text-xs text-gray-500">Registro</p>
                          </div>
                          <p className="text-[#4C1F7A] pl-6" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 600 }}>
                            {selectedInst.fechaRegistro ? new Date(selectedInst.fechaRegistro).toLocaleString() : '—'}
                          </p>
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            
                            <p className="text-xs text-gray-500">Id de imagen</p>
                          </div>
                          <p className="text-[#4C1F7A] pl-6" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 600 }}>
                            {selectedInst.imagenPublicId || '—'}
                          </p>
                        </div>
                        
                      </div>
                    </div>




















                    <div className="grid grid-cols-3 gap-3">
                      <Card className="bg-gradient-to-br from-[#FF8000] to-[#FF9933] border-0 shadow-lg overflow-hidden relative">
                        <CardContent className="p-4 text-center relative z-10">
                          <p className="text-white mb-0.5" style={{ fontWeight: 800, fontSize: '1.75rem' }}>
                            {selectedInst.cantidadCursosDispo}
                          </p>
                          <p className="text-xs text-white/90">Tutorías</p>
                        </CardContent>
                      </Card>
                      <Card className="bg-gradient-to-br from-[#4C1F7A] to-[#6B2FA9] border-0 shadow-lg overflow-hidden relative">
                        <CardContent className="p-4 text-center relative z-10">
                          <p className="text-white mb-0.5" style={{ fontWeight: 800, fontSize: '1.75rem' }}>
                            —
                          </p>
                          <p className="text-xs text-white/90">Docentes</p>
                        </CardContent>
                      </Card>
                      <Card className="bg-gradient-to-br from-[#219B9D] to-[#1A8284] border-0 shadow-lg overflow-hidden relative">
                        <CardContent className="p-4 text-center relative z-10">
                          <p className="text-white mb-0.5" style={{ fontWeight: 800, fontSize: '1.75rem' }}>
                            —
                          </p>
                          <p className="text-xs text-white/90">Estudiantes</p>
                        </CardContent>
                      </Card>
                    </div>

                    <Button
                      className="w-full bg-gradient-to-r from-[#FF8000] to-[#FF9933] hover:from-[#FF9933] hover:to-[#FF8000] shadow-lg transition-all duration-200 hover:shadow-xl"
                      style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 700, padding: '1.5rem' }}
                      onClick={() => setViewMode('edit')}
                    >
                      <Edit className="w-5 h-5 mr-2" />
                      Editar Información
                    </Button>
                  </div>
                ) : (
                  // --- MODO EDIT: inputs ligados a formValues, botón Guardar -> PUT ---
                  <div className="space-y-6">
                    <div>
                      <Label htmlFor="nombre">Nombre de la Institución</Label>
                      <Input
                        id="nombre"
                        value={formValues?.nombre ?? ''}
                        onChange={(e) => setFormValues(prev => ({ ...prev, nombre: e.target.value }))}
                        className="focus:border-[#FF8000] focus:ring-[#FF8000]/20"
                      />
                    </div>

                    <div>
                      <Label htmlFor="descripcion">Descripción</Label>
                      <Textarea
                        id="descripcion"
                        value={formValues?.descripcion ?? ''}
                        onChange={(e) => setFormValues(prev => ({ ...prev, descripcion: e.target.value }))}
                        rows={4}
                        className="focus:border-[#FF8000] focus:ring-[#FF8000]/20"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-5">
                      <div>
                        <Label htmlFor="ciudad">Ciudad</Label>
                        <Input
                          id="ciudad"
                          value={formValues?.ciudad ?? ''}
                          onChange={(e) => setFormValues(prev => ({ ...prev, ciudad: e.target.value }))}
                          className="focus:border-[#FF8000] focus:ring-[#FF8000]/20"
                        />
                      </div>
                      <div>
                        <Label htmlFor="pais">País</Label>
                        <Input
                          id="pais"
                          value={formValues?.pais ?? ''}
                          onChange={(e) => setFormValues(prev => ({ ...prev, pais: e.target.value }))}
                          className="focus:border-[#FF8000] focus:ring-[#FF8000]/20"
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="direccion">Dirección</Label>
                      <Input
                        id="direccion"
                        value={formValues?.direccion ?? ''}
                        onChange={(e) => setFormValues(prev => ({ ...prev, direccion: e.target.value }))}
                        className="focus:border-[#FF8000] focus:ring-[#FF8000]/20"
                      />
                    </div>

                    <div>
                      <Label htmlFor="email">Correo de Contacto</Label>
                      <Input
                        id="email"
                        type="email"
                        value={formValues?.email ?? ''}
                        onChange={(e) => setFormValues(prev => ({ ...prev, email: e.target.value }))}
                        className="focus:border-[#FF8000] focus:ring-[#FF8000]/20"
                      />
                    </div>

                    <div>
                      <Label htmlFor="telefono">Teléfono</Label>
                      <Input
                        id="telefono"
                        value={formValues?.telefono ?? ''}
                        onChange={(e) => setFormValues(prev => ({ ...prev, telefono: e.target.value }))}
                        className="focus:border-[#FF8000] focus:ring-[#FF8000]/20"
                      />
                    </div>

                    <div>
                      <Label htmlFor="website">Sitio Web</Label>
                      <Input
                        id="website"
                        value={formValues?.website ?? ''}
                        onChange={(e) => setFormValues(prev => ({ ...prev, website: e.target.value }))}
                        className="focus:border-[#FF8000] focus:ring-[#FF8000]/20"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-5">
                      <div>
                        <Label htmlFor="urlImage">URL de Imagen</Label>
                        <Input
                          id="urlImage"
                          value={formValues?.urlImage ?? ''}
                          onChange={(e) => setFormValues(prev => ({ ...prev, urlImage: e.target.value }))}
                          className="focus:border-[#FF8000] focus:ring-[#FF8000]/20"
                        />
                      </div>
                      <div>
                        <Label htmlFor="idiomaBase">Idioma Base</Label>
                        <Input
                          id="idiomaBase"
                          value={formValues?.idiomaBase ?? ''}
                          onChange={(e) => setFormValues(prev => ({ ...prev, idiomaBase: e.target.value }))}
                          className="focus:border-[#FF8000] focus:ring-[#FF8000]/20"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-5">
                      <div>
                        <Label htmlFor="estado">Estado</Label>
                        <select
                          id="estado"
                          value={formValues?.estado ? 'activo' : 'inactivo'}
                          onChange={(e) => setFormValues(prev => ({ ...prev, estado: e.target.value === 'activo' }))}
                          className="w-full rounded-md border px-3 py-2 focus:outline-none focus:ring-1 focus:ring-[#FF8000]"
                        >
                          <option value="activo">Activo</option>
                          <option value="inactivo">Inactivo</option>
                        </select>
                      </div>
                    </div>

                    

                    <div className="flex gap-3 pt-6">
                      <Button
                        className="flex-1 bg-gradient-to-r from-[#FF8000] to-[#FF9933] hover:from-[#FF9933] hover:to-[#FF8000] shadow-lg py-6"
                        onClick={handleSaveEdit}
                        disabled={saving}
                      >
                        {saving ? 'Guardando...' : 'Guardar Cambios'}
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => {
                          setViewMode('view');
                          setFormValues({ ...selectedInst });
                        }}
                        className="hover:bg-gray-100 py-6"
                      >
                        Cancelar
                      </Button>
                    </div>
                  </div>
                )}
              </motion.div>
            </div>
          )}
        </SheetContent>
      </Sheet>

      {/* Diálogo de confirmación para desactivar institución */}
      <AlertDialog open={deleteDialog !== null} onOpenChange={() => setDeleteDialog(null)}>
        <AlertDialogContent>
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="space-y-4"
          >
            <AlertDialogHeader>
              <AlertDialogTitle className="text-[#4C1F7A]">
                ¿Estás seguro de desactivar esta institución?
              </AlertDialogTitle>
              <AlertDialogDescription>
                Esta acción desactivará la institución. Las tutorías existentes no se eliminarán pero la institución no podrá crear nuevas hasta que se reactive.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction
                className="bg-red-500 hover:bg-red-600"
                onClick={() => deleteDialog && handleDelete(deleteDialog)}
              >
                Desactivar Institución
              </AlertDialogAction>
            </AlertDialogFooter>
          </motion.div>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}