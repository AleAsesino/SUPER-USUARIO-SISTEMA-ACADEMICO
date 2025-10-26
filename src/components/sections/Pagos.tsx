import { useState } from 'react';
import { motion } from 'motion/react';
import { DollarSign, TrendingUp, Clock, RefreshCw, FileText, Calendar } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { toast } from 'sonner@2.0.3';
import CountUp from './CountUp';

import { PagoDTO } from '../../types/PagoDTO';
import { useAuthAxios } from '../../api/useAuthAxios';

const statsCards = [
  { title: 'Ingresos Totales', value: 487500, icon: DollarSign, color: '#FF8000', prefix: '$' },
  { title: 'Pagos Pendientes', value: 23400, icon: Clock, color: '#4C1F7A', prefix: '$' },
  { title: 'Reembolsos Realizados', value: 3200, icon: RefreshCw, color: '#219B9D', prefix: '$' },
];

export default function Pagos() {
  const token = localStorage.getItem("token");

  // Pedimos un arreglo de pagos
  const { data, loading, error } = useAuthAxios<PagoDTO[]>({
    url: "http://localhost:8080/administracion-pago-sistema?page=0&size=10",
    token: token ?? "",
    method: "GET",
  });

  // fuente segura para la UI
  const pagos: PagoDTO[] = data ?? [];

  const [filtroInstitucion, setFiltroInstitucion] = useState('todas');
  const [filtroEstado, setFiltroEstado] = useState('todos');
  const [filtroMetodo, setFiltroMetodo] = useState('todos');
  const [selectedPago, setSelectedPago] = useState<PagoDTO | null>(null);

  const handleUpdateStatus = (idPago: number) => {
    toast.success(`Estado del pago ${idPago} actualizado`, {
      description: 'El cambio se ha guardado correctamente',
    });
  };

  const matchesEstado = (pagoEstado: string, filtro: string) => {
    if (!filtro || filtro === 'todos') return true;
    const pe = (pagoEstado || '').toLowerCase();
    const f = filtro.toLowerCase();

    // casuísticas comunes: permitir match por palabras clave
    if (f.includes('pag')) return pe.includes('final') || pe.includes('pag') || pe.includes('paid');
    if (f.includes('pend')) return pe.includes('pend');
    if (f.includes('reem') || f.includes('reemb')) return pe.includes('reem') || pe.includes('refund') || pe.includes('reembols');
    // fallback por inclusión
    return pe.includes(f);
  };

  const filteredPagos = pagos.filter(pago => {
    const matchesInstitucion = filtroInstitucion === 'todas' || (pago.nombreInstitucion || '') === filtroInstitucion;
    const matchesEstadoFilter = matchesEstado(pago.estadoPago || '', filtroEstado);
    const matchesMetodo = filtroMetodo === 'todos' || (pago.metodoPago || '') === filtroMetodo;
    return matchesInstitucion && matchesEstadoFilter && matchesMetodo;
  });

  return (
    <div className="space-y-6">
      <h1 className="text-[#4C1F7A]">Gestión de Pagos</h1>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {statsCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
              whileHover={{ scale: 1.05, y: -5 }}
            >
              <Card className="relative overflow-hidden group cursor-pointer">
                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  style={{
                    background: `linear-gradient(135deg, ${stat.color}22 0%, transparent 100%)`
                  }}
                />
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm text-gray-600">{stat.title}</CardTitle>
                  <div
                    className="p-2 rounded-lg group-hover:scale-110 transition-transform duration-300"
                    style={{ backgroundColor: `${stat.color}20` }}
                  >
                    <Icon className="w-5 h-5" style={{ color: stat.color }} />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-[#4C1F7A]">
                    {stat.prefix && <span>{stat.prefix}</span>}
                    <CountUp end={stat.value} duration={2} />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
        <Select value={filtroInstitucion} onValueChange={setFiltroInstitucion}>
          <SelectTrigger>
            <SelectValue placeholder="Filtrar por Institución" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todas">Todas las instituciones</SelectItem>
            <SelectItem value="MIT">MIT</SelectItem>
            <SelectItem value="Harvard">Harvard</SelectItem>
            <SelectItem value="Stanford">Stanford</SelectItem>
            <SelectItem value="Oxford">Oxford</SelectItem>
            <SelectItem value="Cambridge">Cambridge</SelectItem>
            <SelectItem value="UNAM">UNAM</SelectItem>
          </SelectContent>
        </Select>

        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-gray-400" />
          <Select defaultValue="mes">
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="semana">Esta Semana</SelectItem>
              <SelectItem value="mes">Este Mes</SelectItem>
              <SelectItem value="trimestre">Este Trimestre</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Select value={filtroEstado} onValueChange={setFiltroEstado}>
          <SelectTrigger>
            <SelectValue placeholder="Filtrar por Estado" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos los estados</SelectItem>
            <SelectItem value="Pagado">Pagado</SelectItem>
            <SelectItem value="Pendiente">Pendiente</SelectItem>
            <SelectItem value="Reembolsado">Reembolsado</SelectItem>
          </SelectContent>
        </Select>

        <Select value={filtroMetodo} onValueChange={setFiltroMetodo}>
          <SelectTrigger>
            <SelectValue placeholder="Método de Pago" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos los métodos</SelectItem>
            <SelectItem value="Tarjeta">Tarjeta</SelectItem>
            <SelectItem value="PayPal">PayPal</SelectItem>
            <SelectItem value="Transferencia">Transferencia</SelectItem>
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
              <TableHead>Fecha</TableHead>
              <TableHead>Monto</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead>Tutoría</TableHead>
              <TableHead>Estudiante</TableHead>
              <TableHead>Institución</TableHead>
              <TableHead>Método</TableHead>
              <TableHead>Referencia</TableHead>
              <TableHead>Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredPagos.map((pago, index) => (
              <motion.tr
                key={pago.idPago}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{
                  backgroundColor: '#FF800010',
                  scale: 1.005,
                }}
                className="cursor-pointer transition-all duration-300"
              >
                <TableCell>{pago.fechaCreacion?.split('T')[0]}</TableCell>
                <TableCell className="text-[#FF8000]">${pago.monto}</TableCell>
                <TableCell>
                  <Badge
                    className={
                      pago.estadoPago?.toLowerCase().includes('final') || pago.estadoPago?.toLowerCase().includes('paid')
                        ? 'bg-green-100 text-green-700 hover:bg-green-100'
                        : pago.estadoPago?.toLowerCase().includes('pend')
                        ? 'bg-yellow-100 text-yellow-700 hover:bg-yellow-100'
                        : 'bg-blue-100 text-blue-700 hover:bg-blue-100'
                    }
                  >
                    {pago.estadoPago}
                  </Badge>
                </TableCell>
                <TableCell>{pago.nombreTutoria}</TableCell>
                <TableCell>{pago.nombreEstudiante} {pago.apellidoPaterno} {pago.apellidoMaterno}</TableCell>
                <TableCell>{pago.nombreInstitucion}</TableCell>
                <TableCell>{pago.metodoPago}</TableCell>
                <TableCell className="text-sm text-gray-600">{pago.idTransacExt.substring(0,17)+"..."}</TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setSelectedPago(pago)}
                      className="hover:bg-[#FF8000] hover:text-white"
                    >
                      <FileText className="w-4 h-4" />
                    </Button>
                    <motion.div
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleUpdateStatus(pago.idPago)}
                        className="hover:bg-[#4C1F7A] hover:text-white"
                      >
                        <RefreshCw className="w-4 h-4" />
                      </Button>
                    </motion.div>
                  </div>
                </TableCell>
              </motion.tr>
            ))}
          </TableBody>
        </Table>
      </motion.div>

      {/* Payment Detail Dialog */}
      <Dialog open={selectedPago !== null} onOpenChange={() => setSelectedPago(null)}>
        <DialogContent className="sm:max-w-[500px]">
          {selectedPago && (
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
            >
              <DialogHeader>
                <DialogTitle className="text-[#4C1F7A]">Comprobante de Pago</DialogTitle>
              </DialogHeader>
              <div className="mt-6 space-y-4">
                <div className="p-6 bg-gradient-to-br from-[#FF8000]/20 to-[#4C1F7A]/20 rounded-lg">
                  <div className="text-center">
                    <p className="text-sm text-gray-600">Monto</p>
                    <p className="text-4xl text-[#FF8000]">${selectedPago.monto}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">Referencia</p>
                    <p className="text-[#4C1F7A]">
                      {selectedPago.idTransacExt?.length > 17
                        ? selectedPago.idTransacExt.substring(0, 17) + "..."
                        : selectedPago.idTransacExt}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Fecha de creacion</p>
                    <p className="text-[#4C1F7A]">
                      {selectedPago.fechaCreacion?.split('T')[0]}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Estado</p>
                    <Badge
                      className={
                        selectedPago.estadoPago?.toLowerCase().includes('final') || selectedPago.estadoPago?.toLowerCase().includes('paid')
                          ? 'bg-green-100 text-green-700'
                          : selectedPago.estadoPago?.toLowerCase().includes('pend')
                          ? 'bg-yellow-100 text-yellow-700'
                          : 'bg-blue-100 text-blue-700'
                      }
                    >
                      {selectedPago.estadoPago}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Método</p>
                    <p className="text-[#4C1F7A]">{selectedPago.metodoPago}</p>
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <p className="text-sm text-gray-500">Tutoría</p>
                  <p className="text-[#4C1F7A]">{selectedPago.nombreTutoria}</p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Estudiante</p>
                  <p className="text-[#4C1F7A]">{selectedPago.nombreEstudiante} {selectedPago.apellidoPaterno} {selectedPago.apellidoMaterno}</p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Institución</p>
                  <p className="text-[#4C1F7A]">{selectedPago.nombreInstitucion}</p>
                </div>

                <Button
                  className="w-full bg-gradient-to-r from-[#FF8000] to-[#FF9933]"
                  onClick={() => toast.success('Comprobante descargado')}
                >
                  <FileText className="w-4 h-4 mr-2" />
                  Descargar Comprobante
                </Button>
              </div>
            </motion.div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}