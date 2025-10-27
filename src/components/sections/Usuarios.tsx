// ...existing code...
import { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'motion/react';
import { Search, Eye, Lock, Unlock, RefreshCw, Trash2, CheckCircle, ChevronsLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Input } from '../ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '../ui/sheet';
import { Label } from '../ui/label';
import { toast } from 'sonner@2.0.3';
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

import { useAuthAxios } from '../../api/useAuthAxios';
import { UsuarioDTO } from '../../types/UsuarioDTO';
import { EstudianteDTO } from '../../types/EstudianteDTO';
import { DocenteDTO } from '../../types/DocenteDTO';
import { AdminInstitucionalDTO } from '../../types/AdminInstitucionalDTO';

export default function Usuarios() {
  const token = localStorage.getItem("token") ?? "";

  // helper: resolver base URL usando VITE_API_URL (acepta rutas absolutas)
  const resolveUrl = (u: string) => {
    const base = (import.meta as any).env?.VITE_API_URL ?? "";
    if (/^(https?:)?\/\//i.test(u)) return u;
    if (!base) return u;
    return `${base.replace(/\/$/, "")}/${u.replace(/^\//, "")}`;
  };

  // PAGINACIÓN
  const [page, setPage] = useState<number>(0);
  const [size, setSize] = useState<number>(10);

  // listado principal (backend) - useAuthAxios ya resuelve base
  const { data: usuariosData, loading: loadingUsuarios, error: errorUsuarios, fetchData: fetchUsuarios } = useAuthAxios<UsuarioDTO[]>({
    url: `/administracion-usuario-sistema?page=${page}&size=${size}`,
    token,
    method: "GET"
  });

  // lista para UI
  const [localUsers, setLocalUsers] = useState<UsuarioDTO[]>([]);
  useEffect(() => {
    if (usuariosData) setLocalUsers(usuariosData);
    else setLocalUsers([]);
  }, [usuariosData]);

  const [filtroRol, setFiltroRol] = useState('todos');
  const [filtroPais, setFiltroPais] = useState('todos');
  const [filtroEstado, setFiltroEstado] = useState('todos');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState<UsuarioDTO | null>(null);
  const [viewMode, setViewMode] = useState<'view' | 'edit'>('view');
  const [deleteDialog, setDeleteDialog] = useState<number | null>(null);

  // detalles role-specific (solo para VIEW)
  const [detalleEstudiante, setDetalleEstudiante] = useState<EstudianteDTO | null>(null);
  const [detalleDocente, setDetalleDocente] = useState<DocenteDTO | null>(null);
  const [detalleAdminInst, setDetalleAdminInst] = useState<AdminInstitucionalDTO | null>(null);

  // formularios independientes para EDIT (no comparten estado con VIEW)
  const [formEstudiante, setFormEstudiante] = useState<Partial<EstudianteDTO> | null>(null);
  const [formDocente, setFormDocente] = useState<Partial<DocenteDTO> | null>(null);
  const [formAdminInst, setFormAdminInst] = useState<Partial<AdminInstitucionalDTO> | null>(null);

  const [blockingId, setBlockingId] = useState<number | null>(null);

  // Bloquear / Desbloquear (axios + resolveUrl)
  const handleBlock = async (id: number, currentState: string) => {
    try {
      setBlockingId(id);
      const isActive = (currentState ?? '').toString().toUpperCase() === 'ACTIVO';
      const endpoint = isActive
        ? `/administracion-usuario-sistema/bloquear/${id}`
        : `/administracion-usuario-sistema/desbloquear/${id}`;

      const resp = await axios({
        url: resolveUrl(endpoint),
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        }
      });

      const updated: Partial<UsuarioDTO> | null = resp.data ?? null;

      setLocalUsers(prev => prev.map(u => {
        if (u.idUsuario !== id) return u;
        if (updated && (updated.idUsuario === id || updated.estado)) return { ...u, ...updated } as UsuarioDTO;
        const newEstado = isActive ? 'BLOQUEADO' : 'ACTIVO';
        return { ...u, estado: newEstado } as UsuarioDTO;
      }));

      setSelectedUser(prev => prev && prev.idUsuario === id ? ({ ...(prev as UsuarioDTO), ...(updated ?? {} ) } as UsuarioDTO) : prev);

      toast.success(isActive ? 'Usuario bloqueado' : 'Usuario desbloqueado');
    } catch (err: any) {
      console.error(err);
      toast.error(`No se pudo actualizar estado: ${err?.message ?? err}`);
    } finally {
      setBlockingId(null);
    }
  };

  // Aceptar pendiente
  const handleAccept = async (id: number) => {
    try {
      const resp = await axios({
        url: resolveUrl(`/administracion-usuario-sistema/aceptar/${id}`),
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        }
      });

      const updated = resp.data ?? null;
      setLocalUsers(prev => prev.map(u => u.idUsuario === id ? ({ ...(u as any), ...(updated ?? { estado: 'ACTIVO' }) } as UsuarioDTO) : u));
      toast.success('Usuario aprobado exitosamente');
    } catch (err: any) {
      console.error(err);
      toast.error('No se pudo aprobar el usuario');
    }
  };

  // Eliminar usuario
  const handleDelete = async (id: number) => {
    try {
      await axios({
        url: resolveUrl(`/administracion-usuario-sistema/${id}`),
        method: 'DELETE',
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        }
      });
      setLocalUsers(prev => prev.filter(u => u.idUsuario !== id));
      setDeleteDialog(null);
      toast.success('Usuario eliminado');
    } catch (err: any) {
      console.error(err);
      toast.error('No se pudo eliminar el usuario');
    }
  };

  // Cargar detalle role-specific usando axios
  const loadRoleDetail = async (user: UsuarioDTO) => {
    setDetalleEstudiante(null);
    setDetalleDocente(null);
    setDetalleAdminInst(null);
    setFormEstudiante(null);
    setFormDocente(null);
    setFormAdminInst(null);

    try {
      const headers = { ...(token ? { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } : {}) };

      if (user.rol?.toUpperCase() === 'ESTUDIANTE') {
        const r = await axios({ url: resolveUrl(`/administracion-estudiante-sistema/info/${user.idUsuario}`), method: 'GET', headers });
        const data: EstudianteDTO = r.data;
        setDetalleEstudiante(data);
        setFormEstudiante({ ...data });
      } else if (user.rol?.toUpperCase() === 'DOCENTE') {
        const r = await axios({ url: resolveUrl(`/administracion-docente-sistema/info/${user.idUsuario}`), method: 'GET', headers });
        const data: DocenteDTO = r.data;
        setDetalleDocente(data);
        setFormDocente({ ...data });
      } else if (
        user.rol?.toUpperCase() === 'ADMINISTRADOR_INSTITUCIONAL' ||
        user.rol?.toUpperCase() === 'ADMIN INSTITUCIONAL' ||
        user.rol?.toUpperCase() === 'ADMIN_INSTITUCIONAL'
      ) {
        const r = await axios({ url: resolveUrl(`/administracion-adminInst-sistema/info/${user.idUsuario}`), method: 'GET', headers });
        const data: AdminInstitucionalDTO = r.data;
        setDetalleAdminInst(data);
        setFormAdminInst({ ...data });
      }
    } catch (err) {
      console.error('Error cargando detalle role-specific', err);
      toast.error('No se pudo cargar información detallada del usuario');
    }
  };

  // Abrir vista (solo ver)
  const handleView = async (user: UsuarioDTO) => {
    setSelectedUser(user);
    setViewMode('view');
    await loadRoleDetail(user);
  };

  // Abrir edición
  const handleEdit = async (user: UsuarioDTO) => {
    setSelectedUser(user);
    await loadRoleDetail(user);
    setViewMode('edit');
  };

  // Guardar cambios role-specific usando axios
  const handleSaveRoleUpdate = async () => {
    if (!selectedUser) return;
    try {
      const headers = {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      };

      if (selectedUser.rol?.toUpperCase() === 'ESTUDIANTE' && formEstudiante) {
        const payload = { ...formEstudiante } as EstudianteDTO;
        const r = await axios({ url: resolveUrl(`/administracion-estudiante-sistema`), method: 'PUT', headers, data: payload });
        const updated: EstudianteDTO = r.data ?? payload;
        setDetalleEstudiante(updated);
        setFormEstudiante({ ...updated });
        setSelectedUser(prev => prev ? ({ ...prev, email: updated.email ?? prev.email, nombreCompleto: `${updated.nombre} ${updated.apellidoPaterno} ${updated.apellidoMaterno}` }) : prev);
        setLocalUsers(prev => prev.map(u => u.idUsuario === selectedUser.idUsuario ? ({ ...u, email: updated.email ?? u.email, nombreCompleto: `${updated.nombre} ${updated.apellidoPaterno} ${updated.apellidoMaterno}` }) : u));
        toast.success('Estudiante actualizado');
      } else if (selectedUser.rol?.toUpperCase() === 'DOCENTE' && formDocente) {
        const payload = { ...formDocente } as DocenteDTO;
        const r = await axios({ url: resolveUrl(`/administracion-docente-sistema`), method: 'PUT', headers, data: payload });
        const updated: DocenteDTO = r.data ?? payload;
        setDetalleDocente(updated);
        setFormDocente({ ...updated });
        setSelectedUser(prev => prev ? ({ ...prev, email: updated.email ?? prev.email, nombreCompleto: `${updated.nombre} ${updated.apellidoPaterno} ${updated.apellidoMaterno}` }) : prev);
        setLocalUsers(prev => prev.map(u => u.idUsuario === selectedUser.idUsuario ? ({ ...u, email: updated.email ?? u.email, nombreCompleto: `${updated.nombre} ${updated.apellidoPaterno} ${updated.apellidoMaterno}` }) : u));
        toast.success('Docente actualizado');
      } else if (
        (selectedUser.rol?.toUpperCase() === 'ADMINISTRADOR_INSTITUCIONAL' ||
         selectedUser.rol?.toUpperCase() === 'ADMIN INSTITUCIONAL' ||
         selectedUser.rol?.toUpperCase() === 'ADMIN_INSTITUCIONAL') && formAdminInst
      ) {
        const payload = { ...formAdminInst } as AdminInstitucionalDTO;
        const r = await axios({ url: resolveUrl(`/administracion-adminInst-sistema`), method: 'PUT', headers, data: payload });
        const updated: AdminInstitucionalDTO = r.data ?? payload;
        setDetalleAdminInst(updated);
        setFormAdminInst({ ...updated });
        setSelectedUser(prev => prev ? ({ ...prev, email: updated.email ?? prev.email, nombreCompleto: `${updated.nombre} ${updated.apellidoPaterno} ${updated.apellidoMaterno}` }) : prev);
        setLocalUsers(prev => prev.map(u => u.idUsuario === selectedUser.idUsuario ? ({ ...u, email: updated.email ?? u.email, nombreCompleto: `${updated.nombre} ${updated.apellidoPaterno} ${updated.apellidoMaterno}` }) : u));
        toast.success('Administrador institucional actualizado');
      }

      // refrescar listado (useAuthAxios acepta overrides)
      await fetchUsuarios?.({ url: `/administracion-usuario-sistema?page=${page}&size=${size}` });
      setViewMode('view');
    } catch (err: any) {
      console.error(err);
      toast.error('No se pudo guardar la información');
    }
  };

  // filtros y búsqueda
  const usuarios = localUsers ?? [];
  const filteredUsers = usuarios.filter(user => {
    const term = searchTerm.trim().toLowerCase();
    const matchesSearch = !term || (user.nombreCompleto ?? '').toLowerCase().includes(term) || (user.email ?? '').toLowerCase().includes(term);
    const matchesRol = filtroRol === 'todos' || (user.rol ?? '') === filtroRol;
    const matchesPais = filtroPais === 'todos' || ((user as any).pais ?? 'todos') === filtroPais;
    const matchesEstado = filtroEstado === 'todos' || (user.estado ?? '') === filtroEstado;
    return matchesSearch && matchesRol && matchesPais && matchesEstado;
  });

  if (loadingUsuarios) {
    return (
      <div className="flex items-center justify-center h-96 text-[#4C1F7A]">
        <p className="text-lg">Cargando usuarios...</p>
      </div>
    );
  }

  if (errorUsuarios) {
    return (
      <div className="flex items-center justify-center h-96 text-red-600">
        <p className="text-lg">Error al cargar usuarios</p>
      </div>
    );
  }

  // paginación helpers
  const canPrev = page > 0;
  const canNext = usuariosData ? usuariosData.length === size : false;
  const goFirst = () => { if (page !== 0) setPage(0); };
  const goPrev = () => { if (canPrev) setPage(p => Math.max(0, p - 1)); };
  const goNext = () => { if (canNext) setPage(p => p + 1); };
  const changeSize = (newSize: number) => { setSize(newSize); setPage(0); };

  return (
    <div className="space-y-10">
      <div className="pb-6 border-b border-gray-200">
        <h1 className="text-[#4C1F7A] text-3xl" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 700 }}>
          Gestión de Usuarios
        </h1>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-5">
        <div className="relative lg:col-span-2">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-[#219B9D]" />
          <Input
            placeholder="Buscar por nombre o email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 focus:border-[#FF8000] focus:ring-[#FF8000]/20"
          />
        </div>

        <Select value={filtroRol} onValueChange={setFiltroRol}>
          <SelectTrigger className="focus:border-[#FF8000] focus:ring-[#FF8000]/20">
            <SelectValue placeholder="Filtrar por Rol" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos los roles</SelectItem>
            <SelectItem value="ESTUDIANTE">Estudiante</SelectItem>
            <SelectItem value="DOCENTE">Docente</SelectItem>
            <SelectItem value="ADMINISTRADOR_INSTITUCIONAL">Admin Institucional</SelectItem>
          </SelectContent>
        </Select>

        <Select value={filtroPais} onValueChange={setFiltroPais}>
          <SelectTrigger className="focus:border-[#FF8000] focus:ring-[#FF8000]/20">
            <SelectValue placeholder="Filtrar por País" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos los países</SelectItem>
            <SelectItem value="México">México</SelectItem>
            <SelectItem value="España">España</SelectItem>
            <SelectItem value="Estados Unidos">Estados Unidos</SelectItem>
            <SelectItem value="Francia">Francia</SelectItem>
            <SelectItem value="China">China</SelectItem>
            <SelectItem value="Brasil">Brasil</SelectItem>
          </SelectContent>
        </Select>

        <Select value={filtroEstado} onValueChange={setFiltroEstado}>
          <SelectTrigger className="focus:border-[#FF8000] focus:ring-[#FF8000]/20">
            <SelectValue placeholder="Filtrar por Estado" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos los estados</SelectItem>
            <SelectItem value="ACTIVO">ACTIVO</SelectItem>
            <SelectItem value="BLOQUEADO">BLOQUEADO</SelectItem>
            <SelectItem value="PENDIENTE">PENDIENTE</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-xl shadow-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-gradient-to-r from-[#FF8000]/10 to-[#4C1F7A]/10">
              <TableHead>Nombre Completo</TableHead>
              <TableHead>Rol</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Idioma</TableHead>
              <TableHead>Fecha Registro</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead>Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredUsers.map((user, index) => (
              <motion.tr key={user.idUsuario} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.05 }} className="cursor-pointer transition-all duration-300">
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-[#FF8000]/30 bg-gray-100 flex items-center justify-center text-sm text-gray-600">
                      {user.urlImage ? (
                        <img src={user.urlImage} alt={user.nombreCompleto} className="w-full h-full object-cover" />
                      ) : (
                        (user.nombreCompleto ?? '').split(' ').map(n => n[0]).slice(0,2).join('')
                      )}
                    </div>
                    <span>{user.nombreCompleto}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge className={user.rol === 'ADMINISTRADOR_INSTITUCIONAL' ? 'bg-[#4C1F7A] text-white' : user.rol === 'DOCENTE' ? 'bg-[#219B9D] text-white' : 'bg-[#FF8000] text-white'}>
                    {user.rol}
                  </Badge>
                </TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>{user.idiomaPreferido ?? '—'}</TableCell>
                <TableCell>{user.fechaRegistro ? new Date(user.fechaRegistro).toLocaleDateString() : '—'}</TableCell>
                <TableCell>
                  <Badge className={user.estado === 'ACTIVO' ? 'bg-green-100 text-green-700' : user.estado === 'BLOQUEADO' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}>
                    {user.estado}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button size="sm" variant="ghost" onClick={() => handleView(user)} className="hover:bg-[#FF8000] hover:text-white" title="Ver perfil"><Eye className="w-4 h-4" /></Button>

                    {user.estado === 'PENDIENTE' && (
                      <Button size="sm" variant="ghost" onClick={() => handleAccept(user.idUsuario)} className="hover:bg-green-500 hover:text-white" title="Aceptar usuario"><CheckCircle className="w-4 h-4" /></Button>
                    )}

                    <Button size="sm" variant="ghost" onClick={() => handleBlock(user.idUsuario, user.estado)} className="hover:bg-[#4C1F7A] hover:text-white" title={user.estado === 'ACTIVO' ? 'Bloquear' : 'Desbloquear'} disabled={blockingId === user.idUsuario}>
                      {user.estado === 'ACTIVO' ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
                    </Button>

                    <Button size="sm" variant="ghost" onClick={() => handleEdit(user)} className="hover:bg-[#219B9D] hover:text-white" title="Editar usuario"><RefreshCw className="w-4 h-4" /></Button>

                    <Button size="sm" variant="ghost" onClick={() => setDeleteDialog(user.idUsuario)} className="hover:bg-red-500 hover:text-white" title="Eliminar usuario"><Trash2 className="w-4 h-4" /></Button>
                  </div>
                </TableCell>
              </motion.tr>
            ))}
          </TableBody>
        </Table>
      </motion.div>

      {/* Paginación */}
      <div className="flex items-center justify-between px-2 py-4">
        <div className="flex items-center gap-2">
          <Button size="sm" variant="ghost" onClick={goFirst} disabled={!canPrev} title="Primera página"><ChevronsLeft className="w-4 h-4" /></Button>
          <Button size="sm" variant="ghost" onClick={goPrev} disabled={!canPrev} title="Página anterior"><ChevronLeft className="w-4 h-4" /></Button>
          <div className="px-3 py-1 rounded-md bg-gray-50 border border-gray-100 text-sm">Página {page + 1}</div>
          <Button size="sm" variant="ghost" onClick={goNext} disabled={!canNext} title="Página siguiente"><ChevronRight className="w-4 h-4" /></Button>
          <div className="text-sm text-gray-500 ml-2">Mostrando {usuarios.length} / página</div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">Registros por página</span>
          <select value={size} onChange={(e) => changeSize(Number(e.target.value))} className="rounded-md border px-2 py-1 text-sm">
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
          </select>
        </div>
      </div>

      {/* User Detail Sheet */}
      <Sheet open={selectedUser !== null} onOpenChange={() => { setSelectedUser(null); setDetalleEstudiante(null); setDetalleDocente(null); setDetalleAdminInst(null); setFormEstudiante(null); setFormDocente(null); setFormAdminInst(null); }}>
        <SheetContent className="w-[33.33vw] max-w-none overflow-hidden p-0 bg-gray-50/50">
          {selectedUser && (
            <div className="h-full flex flex-col">
              <div className="bg-gradient-to-br from-[#4C1F7A] via-[#5D298F] to-[#6B2FA9] px-8 py-4 shadow-xl relative overflow-hidden">
                <SheetHeader className="relative z-10">
                  <SheetTitle className="text-white flex items-center gap-3" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 700, fontSize: '1.5rem' }}>
                    <div className="w-12 h-12 rounded-xl bg-white/15 backdrop-blur-md flex items-center justify-center shadow-lg border border-white/20">
                      <Eye className="w-6 h-6 text-white" />
                    </div>
                    {viewMode === 'view' ? 'Perfil de Usuario' : 'Editar Usuario'}
                  </SheetTitle>
                </SheetHeader>
              </div>

              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex-1 overflow-y-auto px-8 py-7 space-y-6 bg-white">
                <div className="flex flex-col items-center gap-4 pb-6">
                  <div className="relative">
                    <div className="w-32 h-32 rounded-full overflow-hidden ring-4 ring-[#FF8000]/30 shadow-xl bg-gray-100 flex items-center justify-center text-2xl text-gray-600">
                      { (detalleEstudiante?.urlImage ?? detalleDocente?.urlImage ?? detalleAdminInst?.urlImage ?? selectedUser.urlImage) ? (
                        <img
                          src={detalleEstudiante?.urlImage ?? detalleDocente?.urlImage ?? detalleAdminInst?.urlImage ?? selectedUser.urlImage}
                          alt={selectedUser.nombreCompleto}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        (selectedUser.nombreCompleto ?? '').split(' ').map(n => n[0]).slice(0,2).join('')
                      ) }
                    </div>

                    <div className="absolute bottom-1 right-1">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#FF8000] to-[#FF9933] flex items-center justify-center shadow-lg">
                        <Badge className={selectedUser.rol === 'ADMINISTRADOR_INSTITUCIONAL' ? 'bg-[#4C1F7A] text-white' : selectedUser.rol === 'DOCENTE' ? 'bg-[#219B9D] text-white' : 'bg-[#FF8000] text-white'}>
                          {selectedUser.rol}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  <div className="text-center mt-6">
                    <h3 className="text-[#4C1F7A] mb-2" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 700, fontSize: '1.5rem' }}>
                      {selectedUser.nombreCompleto}
                    </h3>
                    <p className="text-sm text-gray-600">{selectedUser.email}</p>
                    <Badge className={selectedUser.estado === 'ACTIVO' ? 'bg-green-100 text-green-700' : selectedUser.estado === 'BLOQUEADO' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}>
                      {selectedUser.estado}
                    </Badge>
                  </div>
                </div>

                {viewMode === 'view' ? (
                  <div className="space-y-6">
                    {/* Información general (vertical) */}
                    <div className="bg-white border border-[#4C1F7A]/20 p-5 rounded-2xl shadow-sm">
                      <div className="flex flex-col gap-3 text-sm">
                        <div>
                          <p className="text-xs text-gray-500">Email</p>
                          <p className="text-[#4C1F7A] font-semibold break-words">{selectedUser.email}</p>
                        </div>

                        <div>
                          <p className="text-xs text-gray-500">Fecha Registro</p>
                          <p className="text-[#4C1F7A] font-semibold">{selectedUser.fechaRegistro ? new Date(selectedUser.fechaRegistro!).toLocaleString() : '—'}</p>
                        </div>

                        <div>
                          <p className="text-xs text-gray-500">Idioma</p>
                          <p className="text-[#4C1F7A] font-semibold">{selectedUser.idiomaPreferido ?? '—'}</p>
                        </div>

                        <div>
                          <p className="text-xs text-gray-500">Estado</p>
                          <p className="text-[#4C1F7A] font-semibold">{selectedUser.estado}</p>
                        </div>
                      </div>
                    </div>

                    {/* ESTUDIANTE */}
                    {selectedUser.rol?.toUpperCase() === 'ESTUDIANTE' && (
                      <div className="bg-white border border-[#4C1F7A]/20 p-5 rounded-2xl shadow-sm">
                        <div className="flex flex-col gap-3 text-sm">
                          <div>
                            <p className="text-xs text-gray-500">Nombres</p>
                            <p className="text-[#4C1F7A] font-semibold break-words">{detalleEstudiante?.nombre ?? '—'}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Apellido Paterno</p>
                            <p className="text-[#4C1F7A] font-semibold break-words">{detalleEstudiante?.apellidoPaterno ?? '—'}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Apellido Materno</p>
                            <p className="text-[#4C1F7A] font-semibold break-words">{detalleEstudiante?.apellidoMaterno ?? '—'}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Fecha de Nacimiento</p>
                            <p className="text-[#4C1F7A] font-semibold">{detalleEstudiante?.fechaNacimiento ? new Date(detalleEstudiante.fechaNacimiento).toLocaleDateString() : '—'}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Celular</p>
                            <p className="text-[#4C1F7A] font-semibold break-words">{detalleEstudiante?.celular ?? '—'}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Email</p>
                            <p className="text-[#4C1F7A] font-semibold break-words">{detalleEstudiante?.email ?? '—'}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Idioma preferido</p>
                            <p className="text-[#4C1F7A] font-semibold">{detalleEstudiante?.idiomaPreferido ?? '—'}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Fecha registro</p>
                            <p className="text-[#4C1F7A] font-semibold">{detalleEstudiante?.fechaRegistro ? new Date(detalleEstudiante.fechaRegistro).toLocaleString() : '—'}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">URL de imagen</p>
                            <p className="text-[#4C1F7A] font-semibold">{detalleEstudiante?.urlImage ?? '—'}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Imagen Public ID</p>
                            <p className="text-[#4C1F7A] font-semibold">{detalleEstudiante?.imagenPublicId ?? '—'}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Nivel Academico</p>
                            <p className="text-[#4C1F7A] font-semibold">{detalleEstudiante?.nivelAcademico ?? '—'}</p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* DOCENTE */}
                    {selectedUser.rol?.toUpperCase() === 'DOCENTE' && (
                      <div className="bg-white border border-[#4C1F7A]/20 p-5 rounded-2xl shadow-sm">
                        <div className="flex flex-col gap-3 text-sm">
                          <div>
                            <p className="text-xs text-gray-500">Nombres</p>
                            <p className="text-[#4C1F7A] font-semibold break-words">{detalleDocente?.nombre ?? '—'}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Apellido Paterno</p>
                            <p className="text-[#4C1F7A] font-semibold break-words">{detalleDocente?.apellidoPaterno ?? '—'}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Apellido Materno</p>
                            <p className="text-[#4C1F7A] font-semibold break-words">{detalleDocente?.apellidoMaterno ?? '—'}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Fecha de Nacimiento</p>
                            <p className="text-[#4C1F7A] font-semibold">{detalleDocente?.fechaNacimiento ? new Date(detalleDocente.fechaNacimiento).toLocaleDateString() : '—'}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Celular</p>
                            <p className="text-[#4C1F7A] font-semibold break-words">{detalleDocente?.celular ?? '—'}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Email</p>
                            <p className="text-[#4C1F7A] font-semibold break-words">{detalleDocente?.email ?? '—'}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Idioma preferido</p>
                            <p className="text-[#4C1F7A] font-semibold">{detalleDocente?.idiomaPreferido ?? '—'}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Fecha registro</p>
                            <p className="text-[#4C1F7A] font-semibold">{detalleDocente?.fechaRegistro ? new Date(detalleDocente.fechaRegistro).toLocaleString() : '—'}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">URL de imagen</p>
                            <p className="text-[#4C1F7A] font-semibold">{detalleDocente?.urlImage ?? '—'}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Imagen Public ID</p>
                            <p className="text-[#4C1F7A] font-semibold">{detalleDocente?.imagenPublicId ?? '—'}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Especialidad</p>
                            <p className="text-[#4C1F7A] font-semibold">{detalleDocente?.especialidad ?? '—'}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Experiencia</p>
                            <p className="text-[#4C1F7A] font-semibold">{detalleDocente?.experiencia ?? '—'}</p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* ADMIN INSTITUCIONAL */}
                    {(selectedUser.rol?.toUpperCase() === 'ADMINISTRADOR_INSTITUCIONAL' || selectedUser.rol?.toUpperCase() === 'ADMIN INSTITUCIONAL' || selectedUser.rol?.toUpperCase() === 'ADMIN_INSTITUCIONAL') && (
                      <div className="bg-white border border-[#4C1F7A]/20 p-5 rounded-2xl shadow-sm">
                        <div className="flex flex-col gap-3 text-sm">
                          <div>
                            <p className="text-xs text-gray-500">Nombres</p>
                            <p className="text-[#4C1F7A] font-semibold break-words">{detalleAdminInst?.nombre ?? '—'}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Apellido Paterno</p>
                            <p className="text-[#4C1F7A] font-semibold break-words">{detalleAdminInst?.apellidoPaterno ?? '—'}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Apellido Materno</p>
                            <p className="text-[#4C1F7A] font-semibold break-words">{detalleAdminInst?.apellidoMaterno ?? '—'}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Fecha de Nacimiento</p>
                            <p className="text-[#4C1F7A] font-semibold">{detalleAdminInst?.fechaNacimiento ? new Date(detalleAdminInst.fechaNacimiento).toLocaleDateString() : '—'}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Celular</p>
                            <p className="text-[#4C1F7A] font-semibold break-words">{detalleAdminInst?.celular ?? '—'}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Email</p>
                            <p className="text-[#4C1F7A] font-semibold break-words">{detalleAdminInst?.email ?? '—'}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Idioma preferido</p>
                            <p className="text-[#4C1F7A] font-semibold">{detalleAdminInst?.idiomaPreferido ?? '—'}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Fecha registro</p>
                            <p className="text-[#4C1F7A] font-semibold">{detalleAdminInst?.fechaRegistro ? new Date(detalleAdminInst.fechaRegistro).toLocaleString() : '—'}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">URL de imagen</p>
                            <p className="text-[#4C1F7A] font-semibold">{detalleAdminInst?.urlImage ?? '—'}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Imagen Public ID</p>
                            <p className="text-[#4C1F7A] font-semibold">{detalleAdminInst?.imagenPublicId ?? '—'}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Cargo</p>
                            <p className="text-[#4C1F7A] font-semibold">{detalleAdminInst?.cargo ?? '—'}</p>
                          </div>
                        </div>
                      </div>
                    )}

                    <Button className="w-full bg-gradient-to-r from-[#FF8000] to-[#FF9933] shadow-lg" onClick={() => setViewMode('edit')}>
                      <RefreshCw className="w-5 h-5 mr-2" /> Editar Información
                    </Button>
                  </div>
                ) : (
                  // EDIT mode: inputs controlados usando form states
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 gap-5">
                      {/* ESTUDIANTE edit fields */}
                      {selectedUser.rol?.toUpperCase() === 'ESTUDIANTE' && formEstudiante && (
                        <>
                          <div><Label>Email</Label><Input value={formEstudiante.email ?? ''} onChange={(e) => setFormEstudiante(prev => ({ ...(prev ?? {}), email: e.target.value}))} type="email" /></div>
                          <div><Label>Nombre</Label><Input value={formEstudiante.nombre ?? ''} onChange={(e) => setFormEstudiante(prev => ({ ...(prev ?? {}), nombre: e.target.value }))} /></div>
                          <div><Label>Apellido Paterno</Label><Input value={formEstudiante.apellidoPaterno ?? ''} onChange={(e) => setFormEstudiante(prev => ({ ...(prev ?? {}), apellidoPaterno: e.target.value }))} /></div>
                          <div><Label>Apellido Materno</Label><Input value={formEstudiante.apellidoMaterno ?? ''} onChange={(e) => setFormEstudiante(prev => ({ ...(prev ?? {}), apellidoMaterno: e.target.value }))} /></div>
                          <div><Label>Fecha Nacimiento</Label><Input value={formEstudiante.fechaNacimiento ?? ''} onChange={(e) => setFormEstudiante(prev => ({ ...(prev ?? {}), fechaNacimiento: e.target.value }))} type="date"/></div>
                          <div><Label>Celular</Label><Input value={formEstudiante.celular ?? ''} onChange={(e) => setFormEstudiante(prev => ({ ...(prev ?? {}), celular: e.target.value }))} /></div>
                          <div><Label>Idioma Preferido</Label><Input value={formEstudiante.idiomaPreferido ?? ''} onChange={(e) => setFormEstudiante(prev => ({ ...(prev ?? {}), idiomaPreferido: e.target.value }))} /></div>
                          <div><Label>URL Imagen</Label><Input value={formEstudiante.urlImage ?? ''} onChange={(e) => setFormEstudiante(prev => ({ ...(prev ?? {}), urlImage: e.target.value }))} /></div>
                          <div><Label>Imagen Public ID</Label><Input value={formEstudiante.imagenPublicId ?? ''} onChange={(e) => setFormEstudiante(prev => ({ ...(prev ?? {}), imagenPublicId: e.target.value }))} /></div>
                          <div><Label>Nivel Académico</Label><Input value={formEstudiante.nivelAcademico ?? ''} onChange={(e) => setFormEstudiante(prev => ({ ...(prev ?? {}), nivelAcademico: e.target.value }))} /></div>
                        </>
                      )}

                      {/* DOCENTE edit fields */}
                      {selectedUser.rol?.toUpperCase() === 'DOCENTE' && formDocente && (
                        <>
                          <div><Label>Email</Label><Input value={formDocente.email ?? ''} onChange={(e) => setFormDocente(prev => ({ ...(prev ?? {}), email: e.target.value}))} type="email" /></div>
                          <div><Label>Nombre</Label><Input value={formDocente.nombre ?? ''} onChange={(e) => setFormDocente(prev => ({ ...(prev ?? {}), nombre: e.target.value }))} /></div>
                          <div><Label>Apellido Paterno</Label><Input value={formDocente.apellidoPaterno ?? ''} onChange={(e) => setFormDocente(prev => ({ ...(prev ?? {}), apellidoPaterno: e.target.value }))} /></div>
                          <div><Label>Apellido Materno</Label><Input value={formDocente.apellidoMaterno ?? ''} onChange={(e) => setFormDocente(prev => ({ ...(prev ?? {}), apellidoMaterno: e.target.value }))} /></div>
                          <div><Label>Fecha Nacimiento</Label><Input value={formDocente.fechaNacimiento ?? ''} onChange={(e) => setFormDocente(prev => ({ ...(prev ?? {}), fechaNacimiento: e.target.value }))} type="date"/></div>
                          <div><Label>Celular</Label><Input value={formDocente.celular ?? ''} onChange={(e) => setFormDocente(prev => ({ ...(prev ?? {}), celular: e.target.value }))} /></div>
                          <div><Label>Idioma Preferido</Label><Input value={formDocente.idiomaPreferido ?? ''} onChange={(e) => setFormDocente(prev => ({ ...(prev ?? {}), idiomaPreferido: e.target.value }))} /></div>
                          <div><Label>URL Imagen</Label><Input value={formDocente.urlImage ?? ''} onChange={(e) => setFormDocente(prev => ({ ...(prev ?? {}), urlImage: e.target.value }))} /></div>
                          <div><Label>Imagen Public ID</Label><Input value={formDocente.imagenPublicId ?? ''} onChange={(e) => setFormDocente(prev => ({ ...(prev ?? {}), imagenPublicId: e.target.value }))} /></div>
                          <div><Label>Especialidad</Label><Input value={formDocente.especialidad ?? ''} onChange={(e) => setFormDocente(prev => ({ ...(prev ?? {}), especialidad: e.target.value }))} /></div>
                          <div><Label>Experiencia (años)</Label><Input type="number" value={String(formDocente.experiencia ?? '')} onChange={(e) => setFormDocente(prev => ({ ...(prev ?? {}), experiencia: Number(e.target.value) }))} /></div>
                        </>
                      )}

                      {/* ADMIN INSTITUCIONAL edit fields */}
                      {selectedUser.rol?.toUpperCase() === 'ADMINISTRADOR_INSTITUCIONAL' && formAdminInst && (
                        <>
                          <div><Label>Email</Label><Input value={formAdminInst.email ?? ''} onChange={(e) => setFormAdminInst(prev => ({ ...(prev ?? {}), email: e.target.value}))} type="email" /></div>
                          <div><Label>Nombre</Label><Input value={formAdminInst.nombre ?? ''} onChange={(e) => setFormAdminInst(prev => ({ ...(prev ?? {}), nombre: e.target.value }))} /></div>
                          <div><Label>Apellido Paterno</Label><Input value={formAdminInst.apellidoPaterno ?? ''} onChange={(e) => setFormAdminInst(prev => ({ ...(prev ?? {}), apellidoPaterno: e.target.value }))} /></div>
                          <div><Label>Apellido Materno</Label><Input value={formAdminInst.apellidoMaterno ?? ''} onChange={(e) => setFormAdminInst(prev => ({ ...(prev ?? {}), apellidoMaterno: e.target.value }))} /></div>
                          <div><Label>Fecha Nacimiento</Label><Input value={formAdminInst.fechaNacimiento ?? ''} onChange={(e) => setFormAdminInst(prev => ({ ...(prev ?? {}), fechaNacimiento: e.target.value }))} type="date"/></div>
                          <div><Label>Celular</Label><Input value={formAdminInst.celular ?? ''} onChange={(e) => setFormAdminInst(prev => ({ ...(prev ?? {}), celular: e.target.value }))} /></div>
                          <div><Label>Idioma Preferido</Label><Input value={formAdminInst.idiomaPreferido ?? ''} onChange={(e) => setFormAdminInst(prev => ({ ...(prev ?? {}), idiomaPreferido: e.target.value }))} /></div>
                          <div><Label>URL Imagen</Label><Input value={formAdminInst.urlImage ?? ''} onChange={(e) => setFormAdminInst(prev => ({ ...(prev ?? {}), urlImage: e.target.value }))} /></div>
                          <div><Label>Imagen Public ID</Label><Input value={formAdminInst.imagenPublicId ?? ''} onChange={(e) => setFormAdminInst(prev => ({ ...(prev ?? {}), imagenPublicId: e.target.value }))} /></div>
                          <div><Label>Cargo</Label><Input value={formAdminInst.cargo ?? ''} onChange={(e) => setFormAdminInst(prev => ({ ...(prev ?? {}), cargo: e.target.value }))} /></div>
                        </>
                      )}

                      <div className="flex gap-3 pt-4">
                        <Button className="flex-1 bg-gradient-to-r from-[#FF8000] to-[#FF9933]" onClick={handleSaveRoleUpdate}>Guardar Cambios</Button>
                        <Button variant="outline" onClick={() => setViewMode('view')}>Cancelar</Button>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            </div>
          )}
        </SheetContent>
      </Sheet>

      {/* Delete Dialog */}
      <AlertDialog open={deleteDialog !== null} onOpenChange={() => setDeleteDialog(null)}>
        <AlertDialogContent>
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="space-y-4">
            <AlertDialogHeader>
              <AlertDialogTitle className="text-[#4C1F7A]">¿Estás seguro?</AlertDialogTitle>
              <AlertDialogDescription>Esta acción eliminará permanentemente al usuario y todos sus datos asociados.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction className="bg-red-500 hover:bg-red-600" onClick={() => deleteDialog && handleDelete(deleteDialog)}>Eliminar</AlertDialogAction>
            </AlertDialogFooter>
          </motion.div>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
//