// ...existing code...
import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Search, Eye, Lock, Unlock, RefreshCw, Trash2, CheckCircle, Mail, Phone, Calendar, MapPin, Globe, Building2, ChevronsLeft, ChevronLeft, ChevronRight, ChevronsRight } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Input } from '../ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '../ui/sheet';
import { Label } from '../ui/label';
import { toast } from 'sonner@2.0.3';
import { ImageWithFallback } from '../figma/ImageWithFallback';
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
  const token = localStorage.getItem("token");

  // PAGINACIÓN: estado de página y tamaño (se usan en la URL)
  const [page, setPage] = useState<number>(0);
  const [size, setSize] = useState<number>(10);

  // Traer usuarios desde backend (useAuthAxios) usando page & size dinámicos
  const { data: usuariosData, loading: loadingUsuarios, error: errorUsuarios, execute: fetchUsuarios } = useAuthAxios<UsuarioDTO[]>({
    url: `http://localhost:8080/administracion-usuario-sistema?page=${page}&size=${size}`,
    token: token ?? "",
    method: "GET"
  });

  // --- PETICIONES ROLE-SPECIFIC (manual) ---
  // Estos hooks usan manual:true y exponen execute para pedir info por id cuando se necesite.
  const { data: EstudianteData, loading: loadingEstudiante, error: errorEstudiante, execute: fetchEstudiante } = useAuthAxios<EstudianteDTO>({
    url: `http://localhost:8080/administracion-estudiante-sistema/info/`, // se usará execute con url dinámico
    token: token ?? "",
    method: "GET",
    manual: true
  });

  const { data: DocenteData, loading: loadingDocente, error: errorDocente, execute: fetchDocente } = useAuthAxios<DocenteDTO>({
    url: `http://localhost:8080/administracion-docente-sistema/info/`,
    token: token ?? "",
    method: "GET",
    manual: true
  });

  const { data: AdminInstData, loading: loadingAdminInst, error: errorAdminInst, execute: fetchAdminInst } = useAuthAxios<AdminInstitucionalDTO>({
    url: `http://localhost:8080/administracion-adminInst-sistema/info/`,
    token: token ?? "",
    method: "GET",
    manual: true
  });

  // PUT (actualizaciones) manuales para cada rol (exponen execute)
  const { data: estudianteRespData, loading: loadingEstudianteResp, error: errorEstudianteResp, execute: updateEstudiante } = useAuthAxios<EstudianteDTO>({
    url: `http://localhost:8080/administracion-estudiante-sistema`,
    token: token ?? "",
    method: "PUT",
    manual: true
  });

  const { data: docenteRespData, loading: loadingDocenteResp, error: errorDocenteResp, execute: updateDocente } = useAuthAxios<DocenteDTO>({
    url: `http://localhost:8080/administracion-docente-sistema`,
    token: token ?? "",
    method: "PUT",
    manual: true
  });

  const { data: adminInstRespData, loading: loadingAdminInstResp, error: errorAdminInstResp, execute: updateAdminInst } = useAuthAxios<AdminInstitucionalDTO>({
    url: `http://localhost:8080/administracion-adminInst-sistema`,
    token: token ?? "",
    method: "PUT",
    manual: true
  });

  // Mantener lista de usuarios basada únicamente en la respuesta del backend
  const [localUsers, setLocalUsers] = useState<UsuarioDTO[]>([]);
  useEffect(() => {
    if (usuariosData) setLocalUsers(usuariosData);
    else setLocalUsers([]); // limpiar si no hay data
  }, [usuariosData]);

  const [filtroRol, setFiltroRol] = useState('todos');
  const [filtroPais, setFiltroPais] = useState('todos');
  const [filtroEstado, setFiltroEstado] = useState('todos');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState<UsuarioDTO | null>(null);
  const [viewMode, setViewMode] = useState<'view' | 'edit'>('view');
  const [deleteDialog, setDeleteDialog] = useState<number | null>(null);

  // Role-specific detail states (para mostrar en el sheet)
  const [detalleEstudiante, setDetalleEstudiante] = useState<EstudianteDTO | null>(null);
  const [detalleDocente, setDetalleDocente] = useState<DocenteDTO | null>(null);
  const [detalleAdminInst, setDetalleAdminInst] = useState<AdminInstitucionalDTO | null>(null);

  // id que se está bloqueando/desbloqueando para deshabilitar el botón mientras se realiza la petición
  const [blockingId, setBlockingId] = useState<number | null>(null);

  // Acción: bloquear / desbloquear usuario -> llama al backend y actualiza la UI con la respuesta
  const handleBlock = async (id: number, currentState: string) => {
    try {
      setBlockingId(id);
      const isActive = currentState?.toLowerCase() === 'activo';
      const endpoint = isActive
        ? `http://localhost:8080/administracion-usuario-sistema/bloquear/${id}`
        : `http://localhost:8080/administracion-usuario-sistema/desbloquear/${id}`;

      const resp = await fetch(endpoint, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        }
      });

      if (!resp.ok) {
        const txt = await resp.text();
        throw new Error(txt || 'Error en la petición de bloqueo');
      }

      const updated: Partial<UsuarioDTO> | null = await resp.json().catch(() => null);

      // Requerimiento: usar datos del backend cuando estén disponibles
      setLocalUsers(prev => prev.map(u => {
        if (u.idUsuario !== id) return u;
        if (updated && updated.idUsuario === id) return { ...u, ...updated } as UsuarioDTO;
        const newEstado = isActive ? 'Bloqueado' : 'Activo';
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

  // Acción: aceptar usuario pendiente (ejemplo de llamada al backend)
  const handleAccept = async (id: number) => {
    try {
      const resp = await fetch(`http://localhost:8080/administracion-usuario-sistema/aceptar/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        }
      });
      if (!resp.ok) throw new Error('Error al aprobar usuario');
      const updated = await resp.json().catch(() => null);
      setLocalUsers(prev => prev.map(u => u.idUsuario === id ? ({ ...(u as any), ...(updated ?? { estado: 'Activo' }) } as UsuarioDTO) : u));
      toast.success('Usuario aprobado exitosamente');
    } catch (err: any) {
      console.error(err);
      toast.error('No se pudo aprobar el usuario');
    }
  };

  // Acción: eliminar usuario (ejemplo, usa DELETE)
  const handleDelete = async (id: number) => {
    try {
      const resp = await fetch(`http://localhost:8080/administracion-usuario-sistema/${id}`, {
        method: 'DELETE',
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        }
      });
      if (!resp.ok) throw new Error('Error al eliminar usuario');
      setLocalUsers(prev => prev.filter(u => u.idUsuario !== id));
      setDeleteDialog(null);
      toast.success('Usuario eliminado');
    } catch (err: any) {
      console.error(err);
      toast.error('No se pudo eliminar el usuario');
    }
  };

  // Al abrir vista: pedir al backend la información role-specific usando las peticiones manuales definidas
  const handleView = async (user: UsuarioDTO) => {
    setSelectedUser(user);
    setViewMode('view');

    // reset detalles anteriores
    setDetalleEstudiante(null);
    setDetalleDocente(null);
    setDetalleAdminInst(null);

    try {
      if (user.rol?.toUpperCase() === 'ESTUDIANTE') {
        // intentar usar execute del hook; si no existe, fallback a fetch
        if (fetchEstudiante) {
          await fetchEstudiante({ url: `http://localhost:8080/administracion-estudiante-sistema/info/${user.idUsuario}` })
            .then(() => setDetalleEstudiante(EstudianteData ?? null))
            .catch(() => {});
          // si el hook no actualiza EstudianteData a tiempo, intentar fetch directo
          if (!EstudianteData) {
            const r = await fetch(`http://localhost:8080/administracion-estudiante-sistema/info/${user.idUsuario}`, { headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) } });
            if (r.ok) setDetalleEstudiante(await r.json());
          }
        } else {
          const r = await fetch(`http://localhost:8080/administracion-estudiante-sistema/info/${user.idUsuario}`, { headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) } });
          if (r.ok) setDetalleEstudiante(await r.json());
        }
      } else if (user.rol?.toUpperCase() === 'DOCENTE') {
        if (fetchDocente) {
          await fetchDocente({ url: `http://localhost:8080/administracion-docente-sistema/info/${user.idUsuario}` })
            .then(() => setDetalleDocente(DocenteData ?? null))
            .catch(() => {});
          if (!DocenteData) {
            const r = await fetch(`http://localhost:8080/administracion-docente-sistema/info/${user.idUsuario}`, { headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) } });
            if (r.ok) setDetalleDocente(await r.json());
          }
        } else {
          const r = await fetch(`http://localhost:8080/administracion-docente-sistema/info/${user.idUsuario}`, { headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) } });
          if (r.ok) setDetalleDocente(await r.json());
        }
      } else if (user.rol?.toUpperCase() === 'ADMINISTRADOR_INSTITUCIONAL' || user.rol?.toUpperCase() === 'ADMIN INSTITUCIONAL' || user.rol?.toUpperCase() === 'ADMIN_INSTITUCIONAL') {
        if (fetchAdminInst) {
          await fetchAdminInst({ url: `http://localhost:8080/administracion-adminInst-sistema/info/${user.idUsuario}` })
            .then(() => setDetalleAdminInst(AdminInstData ?? null))
            .catch(() => {});
          if (!AdminInstData) {
            const r = await fetch(`http://localhost:8080/administracion-adminInst-sistema/info/${user.idUsuario}`, { headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) } });
            if (r.ok) setDetalleAdminInst(await r.json());
          }
        } else {
          const r = await fetch(`http://localhost:8080/administracion-adminInst-sistema/info/${user.idUsuario}`, { headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) } });
          if (r.ok) setDetalleAdminInst(await r.json());
        }
      } else {
        // rol desconocido: no hay detalle role-specific
      }
    } catch (err) {
      console.error('Error cargando detalle role-specific', err);
      toast.error('No se pudo cargar información detallada del usuario');
    }
  };

  const handleEdit = (user: UsuarioDTO) => {
    setSelectedUser(user);
    setViewMode('edit');
    // también precargar detalle si existe (opcional)
    handleView(user);
  };

  // Guardar updates role-specific usando las peticiones PUT manuales
  const handleSaveRoleUpdate = async (payload: any) => {
    if (!selectedUser) return;
    try {
      if (selectedUser.rol?.toUpperCase() === 'ESTUDIANTE') {
        if (updateEstudiante) {
          await updateEstudiante({ body: payload }).then(() => {
            toast.success('Estudiante actualizado');
            // refrescar lista de usuarios recargando página actual
            fetchUsuarios?.({ url: `http://localhost:8080/administracion-usuario-sistema?page=${page}&size=${size}` });
          });
        } else {
          const r = await fetch(`http://localhost:8080/administracion-estudiante-sistema`, { method: 'PUT', headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify(payload) });
          if (r.ok) toast.success('Estudiante actualizado');
        }
      } else if (selectedUser.rol?.toUpperCase() === 'DOCENTE') {
        if (updateDocente) {
          await updateDocente({ body: payload }).then(() => {
            toast.success('Docente actualizado');
            fetchUsuarios?.({ url: `http://localhost:8080/administracion-usuario-sistema?page=${page}&size=${size}` });
          });
        } else {
          const r = await fetch(`http://localhost:8080/administracion-docente-sistema`, { method: 'PUT', headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify(payload) });
          if (r.ok) toast.success('Docente actualizado');
        }
      } else if (selectedUser.rol?.toUpperCase() === 'ADMINISTRADOR_INSTITUCIONAL' || selectedUser.rol?.toUpperCase() === 'ADMIN INSTITUCIONAL' || selectedUser.rol?.toUpperCase() === 'ADMIN_INSTITUCIONAL') {
        if (updateAdminInst) {
          await updateAdminInst({ body: payload }).then(() => {
            toast.success('Administrador institucional actualizado');
            fetchUsuarios?.({ url: `http://localhost:8080/administracion-usuario-sistema?page=${page}&size=${size}` });
          });
        } else {
          const r = await fetch(`http://localhost:8080/administracion-adminInst-sistema`, { method: 'PUT', headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify(payload) });
          if (r.ok) toast.success('Administrador institucional actualizado');
        }
      }
      // cerrar edición y refrescar listado
      setViewMode('view');
      fetchUsuarios?.({ url: `http://localhost:8080/administracion-usuario-sistema?page=${page}&size=${size}` });
    } catch (err: any) {
      console.error(err);
      toast.error('No se pudo guardar la información');
    }
  };

  // Fuente segura para la UI (evita crash si backend no respondió aún)
  const usuarios = localUsers ?? [];

  const filteredUsers = usuarios.filter(user => {
    const term = searchTerm.trim().toLowerCase();
    const matchesSearch = !term || (user.nombreCompleto ?? '').toLowerCase().includes(term) || (user.email ?? '').toLowerCase().includes(term);
    const matchesRol = filtroRol === 'todos' || (user.rol ?? '') === filtroRol;
    const matchesPais = filtroPais === 'todos' || ((user as any).pais ?? 'todos') === filtroPais; // pais puede no venir en DTO
    const matchesEstado = filtroEstado === 'todos' || (user.estado ?? '') === filtroEstado;
    return matchesSearch && matchesRol && matchesPais && matchesEstado;
  });

  // Estados de carga / error simples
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

  // lógica de paginación para la UI:
  // - canPrev: page > 0
  // - canNext: si el array recibido tiene exactamente 'size' elementos asumimos que hay una posible página siguiente
  const canPrev = page > 0;
  const canNext = usuariosData ? usuariosData.length === size : false;

  // helpers de paginación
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
            <SelectItem value="Estudiante">Estudiante</SelectItem>
            <SelectItem value="Docente">Docente</SelectItem>
            <SelectItem value="Admin Institucional">Admin Institucional</SelectItem>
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
            <SelectItem value="Activo">Activo</SelectItem>
            <SelectItem value="Bloqueado">Bloqueado</SelectItem>
            <SelectItem value="Pendiente">Pendiente</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-xl shadow-lg overflow-hidden"
      >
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
              <motion.tr
                key={user.idUsuario}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{
                  backgroundColor: '#FF800010',
                  boxShadow: '0 0 20px rgba(255, 128, 0, 0.2)',
                }}
                className="cursor-pointer transition-all duration-300"
              >
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-[#FF8000]/30 bg-gray-100 flex items-center justify-center text-sm text-gray-600">
                      {(user.nombreCompleto ?? '').split(' ').map(n => n[0]).slice(0,2).join('')}
                    </div>
                    <span>{user.nombreCompleto}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge
                    className={
                      user.rol === 'Admin Institucional'
                        ? 'bg-[#4C1F7A] hover:bg-[#4C1F7A] text-white'
                        : user.rol === 'Docente'
                        ? 'bg-[#219B9D] hover:bg-[#219B9D] text-white'
                        : 'bg-[#FF8000] hover:bg-[#FF8000] text-white'
                    }
                  >
                    {user.rol}
                  </Badge>
                </TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>{user.idiomaPreferido ?? '—'}</TableCell>
                <TableCell>{user.fechaRegistro ? new Date(user.fechaRegistro).toLocaleDateString() : '—'}</TableCell>
                <TableCell>
                  <Badge
                    className={
                      user.estado === 'Activo'
                        ? 'bg-green-100 text-green-700 hover:bg-green-100'
                        : user.estado === 'Bloqueado'
                        ? 'bg-red-100 text-red-700 hover:bg-red-100'
                        : 'bg-yellow-100 text-yellow-700 hover:bg-yellow-100'
                    }
                  >
                    {user.estado}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleView(user)}
                      className="hover:bg-[#FF8000] hover:text-white"
                      title="Ver perfil"
                    >
                      <Eye className="w-4 h-4" />
                    </Button>

                    {user.estado === 'Pendiente' && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleAccept(user.idUsuario)}
                        className="hover:bg-green-500 hover:text-white"
                        title="Aceptar usuario"
                      >
                        <CheckCircle className="w-4 h-4" />
                      </Button>
                    )}

                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleBlock(user.idUsuario, user.estado)}
                      className="hover:bg-[#4C1F7A] hover:text-white"
                      title={user.estado === 'Activo' ? 'Bloquear' : 'Desbloquear'}
                      disabled={blockingId === user.idUsuario}
                    >
                      {user.estado === 'Activo' ? (
                        <Lock className="w-4 h-4" />
                      ) : (
                        <Unlock className="w-4 h-4" />
                      )}
                    </Button>

                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleEdit(user)}
                      className="hover:bg-[#219B9D] hover:text-white"
                      title="Editar usuario"
                    >
                      <RefreshCw className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setDeleteDialog(user.idUsuario)}
                      className="hover:bg-red-500 hover:text-white"
                      title="Eliminar usuario"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </TableCell>
              </motion.tr>
            ))}
          </TableBody>
        </Table>
      </motion.div>

      {/* Paginación: controles simples Prev / Next + selector de tamaño */}
      <div className="flex items-center justify-between px-2 py-4">
        <div className="flex items-center gap-2">
          <Button size="sm" variant="ghost" onClick={goFirst} disabled={!canPrev} title="Primera página">
            <ChevronsLeft className="w-4 h-4" />
          </Button>
          <Button size="sm" variant="ghost" onClick={goPrev} disabled={!canPrev} title="Página anterior">
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <div className="px-3 py-1 rounded-md bg-gray-50 border border-gray-100 text-sm">
            Página {page + 1}
          </div>
          <Button size="sm" variant="ghost" onClick={goNext} disabled={!canNext} title="Página siguiente">
            <ChevronRight className="w-4 h-4" />
          </Button>
          <div className="text-sm text-gray-500 ml-2">Mostrando {usuarios.length} / página</div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">Registros por página</span>
          <select
            value={size}
            onChange={(e) => changeSize(Number(e.target.value))}
            className="rounded-md border px-2 py-1 text-sm"
          >
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
          </select>
        </div>
      </div>

      {/* User Detail Sheet: muestra role-specific según DTOs */}
      <Sheet open={selectedUser !== null} onOpenChange={() => { setSelectedUser(null); setDetalleEstudiante(null); setDetalleDocente(null); setDetalleAdminInst(null); }}>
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

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex-1 overflow-y-auto px-8 py-7 space-y-6 bg-white"
              >
                <div className="flex flex-col items-center gap-4 pb-6">
                  <div className="relative">
                    <div className="w-32 h-32 rounded-full overflow-hidden ring-4 ring-[#FF8000]/30 shadow-xl bg-gray-100 flex items-center justify-center text-2xl text-gray-600">
                      {(selectedUser.nombreCompleto ?? '').split(' ').map(n => n[0]).slice(0,2).join('')}
                    </div>
                    <div className="absolute bottom-1 right-1">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#FF8000] to-[#FF9933] flex items-center justify-center shadow-lg">
                        <Badge
                          className={
                            selectedUser.rol === 'Admin Institucional'
                              ? 'bg-[#4C1F7A] text-white'
                              : selectedUser.rol === 'Docente'
                              ? 'bg-[#219B9D] text-white'
                              : 'bg-[#FF8000] text-white'
                          }
                        >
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
                    <Badge
                      className={
                        selectedUser.estado === 'Activo'
                          ? 'bg-green-100 text-green-700 hover:bg-green-100 mt-2'
                          : selectedUser.estado === 'Bloqueado'
                          ? 'bg-red-100 text-red-700 hover:bg-red-100 mt-2'
                          : 'bg-yellow-100 text-yellow-700 hover:bg-yellow-100 mt-2'
                      }
                    >
                      {selectedUser.estado}
                    </Badge>
                  </div>
                </div>

                {/* VIEW: mostrar info general + role-specific */}
                {viewMode === 'view' ? (
                  <div className="space-y-6">
                    <div className="bg-white border border-[#4C1F7A]/20 p-5 rounded-2xl shadow-sm">
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-xs text-gray-500">Email</p>
                          <p className="text-[#4C1F7A] font-semibold">{selectedUser.email}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Fecha Registro</p>
                          <p className="text-[#4C1F7A] font-semibold">{selectedUser.fechaRegistro ? new Date(selectedUser.fechaRegistro).toLocaleString() : '—'}</p>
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

                    {/* Role-specific panes */}
                    {selectedUser.rol?.toUpperCase() === 'ESTUDIANTE' && (
                      <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                        <h4 className="text-[#4C1F7A] font-semibold mb-2">Información Estudiante</h4>
                        {loadingEstudiante ? <p>Cargando...</p> : detalleEstudiante ? (
                          <div className="text-sm space-y-1">
                            <p><strong>Nivel:</strong> {detalleEstudiante.nivelAcademico}</p>
                            <p><strong>Celular:</strong> {detalleEstudiante.celular}</p>
                            <p><strong>Fecha nacimiento:</strong> {detalleEstudiante.fechaNacimiento}</p>
                            <p><strong>Registro:</strong> {detalleEstudiante.fechaRegistro}</p>
                          </div>
                        ) : <p className="text-sm text-gray-500">No hay detalle disponible.</p>}
                      </div>
                    )}

                    {selectedUser.rol?.toUpperCase() === 'DOCENTE' && (
                      <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                        <h4 className="text-[#4C1F7A] font-semibold mb-2">Información Docente</h4>
                        {loadingDocente ? <p>Cargando...</p> : detalleDocente ? (
                          <div className="text-sm space-y-1">
                            <p><strong>Especialidad:</strong> {detalleDocente.especialidad}</p>
                            <p><strong>Experiencia (años):</strong> {detalleDocente.experiencia}</p>
                            <p><strong>Celular:</strong> {detalleDocente.celular}</p>
                            <p><strong>Registro:</strong> {detalleDocente.fechaRegistro}</p>
                          </div>
                        ) : <p className="text-sm text-gray-500">No hay detalle disponible.</p>}
                      </div>
                    )}

                    {(selectedUser.rol?.toUpperCase() === 'ADMINISTRADOR_INSTITUCIONAL' || selectedUser.rol?.toUpperCase() === 'ADMIN INSTITUCIONAL' || selectedUser.rol?.toUpperCase() === 'ADMIN_INSTITUCIONAL') && (
                      <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                        <h4 className="text-[#4C1F7A] font-semibold mb-2">Información Administrador Institucional</h4>
                        {loadingAdminInst ? <p>Cargando...</p> : detalleAdminInst ? (
                          <div className="text-sm space-y-1">
                            <p><strong>Cargo:</strong> {detalleAdminInst.cargo}</p>
                            <p><strong>Celular:</strong> {detalleAdminInst.celular}</p>
                            <p><strong>Registro:</strong> {detalleAdminInst.fechaRegistro}</p>
                          </div>
                        ) : <p className="text-sm text-gray-500">No hay detalle disponible.</p>}
                      </div>
                    )}

                    <Button
                      className="w-full bg-gradient-to-r from-[#FF8000] to-[#FF9933] shadow-lg"
                      onClick={() => setViewMode('edit')}
                    >
                      <RefreshCw className="w-5 h-5 mr-2" />
                      Editar Información
                    </Button>
                  </div>
                ) : (
                  // EDIT: inputs básicos + botón para enviar role-specific payload al backend
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 gap-5">
                      <div>
                        <Label>Nombre Completo</Label>
                        <Input defaultValue={selectedUser.nombreCompleto} />
                      </div>
                      <div>
                        <Label>Email</Label>
                        <Input defaultValue={selectedUser.email} type="email" />
                      </div>

                      {/* Form role-specific básico (ejemplo): construir payload mínimo y enviar con handleSaveRoleUpdate */}
                      {selectedUser.rol?.toUpperCase() === 'ESTUDIANTE' && detalleEstudiante && (
                        <div>
                          <Label>Nivel académico</Label>
                          <Input defaultValue={detalleEstudiante.nivelAcademico} id="nivelAcademico" />
                        </div>
                      )}

                      {selectedUser.rol?.toUpperCase() === 'DOCENTE' && detalleDocente && (
                        <>
                          <div>
                            <Label>Especialidad</Label>
                            <Input defaultValue={detalleDocente.especialidad} id="especialidad" />
                          </div>
                          <div>
                            <Label>Experiencia (años)</Label>
                            <Input defaultValue={String(detalleDocente.experiencia)} id="experiencia" type="number" />
                          </div>
                        </>
                      )}

                      {selectedUser.rol?.toUpperCase() === 'ADMINISTRADOR_INSTITUCIONAL' && detalleAdminInst && (
                        <div>
                          <Label>Cargo</Label>
                          <Input defaultValue={detalleAdminInst.cargo} id="cargo" />
                        </div>
                      )}

                      <div className="flex gap-3 pt-4">
                        <Button
                          className="flex-1 bg-gradient-to-r from-[#FF8000] to-[#FF9933]"
                          onClick={() => {
                            // construir payload desde inputs DOM (rápido y simple)
                            const payload: any = {};
                            if (selectedUser.rol?.toUpperCase() === 'ESTUDIANTE') {
                              payload.idEstudiante = detalleEstudiante?.idEstudiante;
                              const nivel = (document.getElementById('nivelAcademico') as HTMLInputElement)?.value;
                              if (nivel) payload.nivelAcademico = nivel;
                            } else if (selectedUser.rol?.toUpperCase() === 'DOCENTE') {
                              payload.idDocente = detalleDocente?.idDocente;
                              const esp = (document.getElementById('especialidad') as HTMLInputElement)?.value;
                              const exp = Number((document.getElementById('experiencia') as HTMLInputElement)?.value);
                              if (esp) payload.especialidad = esp;
                              if (!Number.isNaN(exp)) payload.experiencia = exp;
                            } else if (selectedUser.rol?.toUpperCase() === 'ADMINISTRADOR_INSTITUCIONAL') {
                              payload.idAdminInstitucional = detalleAdminInst?.idAdminInstitucional;
                              const cargo = (document.getElementById('cargo') as HTMLInputElement)?.value;
                              if (cargo) payload.cargo = cargo;
                            }
                            handleSaveRoleUpdate(payload);
                          }}
                        >
                          Guardar Cambios
                        </Button>
                        <Button variant="outline" onClick={() => setViewMode('view')}>
                          Cancelar
                        </Button>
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
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="space-y-4"
          >
            <AlertDialogHeader>
              <AlertDialogTitle className="text-[#4C1F7A]">
                ¿Estás seguro?
              </AlertDialogTitle>
              <AlertDialogDescription>
                Esta acción eliminará permanentemente al usuario y todos sus datos asociados.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction
                className="bg-red-500 hover:bg-red-600"
                onClick={() => deleteDialog && handleDelete(deleteDialog)}
              >
                Eliminar
              </AlertDialogAction>
            </AlertDialogFooter>
          </motion.div>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}