import { useState } from 'react';
import { motion } from 'motion/react';
import { Save, RotateCcw, Eye, Globe, DollarSign, Mail, CreditCard } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Switch } from '../ui/switch';
import { Textarea } from '../ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Separator } from '../ui/separator';
import { toast } from 'sonner@2.0.3';

export default function Configuracion() {
  const [plataformaNombre, setPlataformaNombre] = useState('Vista Tutorías');
  const [comision, setComision] = useState('15');
  const [limiteArchivo, setLimiteArchivo] = useState('50');
  const [sandboxMode, setSandboxMode] = useState(true);

  const handleSave = () => {
    toast.success(
      <div className="flex flex-col gap-1">
        <span>✅ Configuración guardada</span>
        <span className="text-sm text-gray-600">Los cambios se han aplicado correctamente</span>
      </div>
    );
  };

  const handleReset = () => {
    toast.info('Valores restaurados a configuración por defecto');
    setPlataformaNombre('Vista Tutorías');
    setComision('15');
    setLimiteArchivo('50');
    setSandboxMode(true);
  };

  const handlePreview = () => {
    toast.info('Mostrando vista previa...');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-[#4C1F7A]">Configuración del Sistema</h1>
        <div className="flex gap-3">
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Button 
              variant="outline"
              onClick={handleReset}
              className="border-[#219B9D] text-[#219B9D] hover:bg-[#219B9D] hover:text-white"
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              Restaurar
            </Button>
          </motion.div>
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Button 
              onClick={handleSave}
              className="bg-gradient-to-r from-[#FF8000] to-[#FF9933] hover:from-[#FF9933] hover:to-[#FF8000]"
            >
              <Save className="w-4 h-4 mr-2" />
              Guardar Cambios
            </Button>
          </motion.div>
        </div>
      </div>

      <Tabs defaultValue="general" className="w-full">
        <TabsList className="grid w-full grid-cols-4 mb-10 h-auto p-2 gap-3 bg-gray-50">
          <TabsTrigger 
            value="general" 
            className="data-[state=active]:bg-[#FF8000] data-[state=active]:text-white data-[state=active]:shadow-md py-3.5 rounded-lg transition-all"
          >
            <Globe className="w-4 h-4 mr-2" />
            <span style={{ fontWeight: 600 }}>General</span>
          </TabsTrigger>
          <TabsTrigger 
            value="finanzas" 
            className="data-[state=active]:bg-[#4C1F7A] data-[state=active]:text-white data-[state=active]:shadow-md py-3.5 rounded-lg transition-all"
          >
            <DollarSign className="w-4 h-4 mr-2" />
            <span style={{ fontWeight: 600 }}>Finanzas</span>
          </TabsTrigger>
          <TabsTrigger 
            value="plantillas" 
            className="data-[state=active]:bg-[#219B9D] data-[state=active]:text-white data-[state=active]:shadow-md py-3.5 rounded-lg transition-all"
          >
            <Mail className="w-4 h-4 mr-2" />
            <span style={{ fontWeight: 600 }}>Plantillas</span>
          </TabsTrigger>
          <TabsTrigger 
            value="pasarelas" 
            className="data-[state=active]:bg-[#FF8000] data-[state=active]:text-white data-[state=active]:shadow-md py-3.5 rounded-lg transition-all"
          >
            <CreditCard className="w-4 h-4 mr-2" />
            <span style={{ fontWeight: 600 }}>Pasarelas</span>
          </TabsTrigger>
        </TabsList>

        {/* General Tab */}
        <TabsContent value="general" className="mt-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <Card>
              <CardHeader>
                <CardTitle className="text-[#4C1F7A]">Configuración General</CardTitle>
                <CardDescription>Ajusta los parámetros globales de la plataforma</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="plataforma-nombre">Nombre de la Plataforma</Label>
                  <Input 
                    id="plataforma-nombre" 
                    value={plataformaNombre}
                    onChange={(e) => setPlataformaNombre(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="logo">Logo Global</Label>
                  <div className="flex gap-3">
                    <Input id="logo" type="file" accept="image/*" />
                    <Button variant="outline" onClick={handlePreview}>
                      <Eye className="w-4 h-4 mr-2" />
                      Previsualizar
                    </Button>
                  </div>
                </div>

                <Separator />

                <div className="space-y-4">
                  <Label>Idiomas Soportados</Label>
                  <div className="grid grid-cols-2 gap-4">
                    {['Español', 'Inglés', 'Francés', 'Portugués', 'Alemán', 'Chino'].map((idioma) => (
                      <div key={idioma} className="flex items-center justify-between p-3 border rounded-lg hover:border-[#FF8000] transition-colors">
                        <Label htmlFor={`idioma-${idioma}`} className="cursor-pointer">
                          {idioma}
                        </Label>
                        <Switch id={`idioma-${idioma}`} defaultChecked />
                      </div>
                    ))}
                  </div>
                </div>

                <Separator />

                <div className="space-y-4">
                  <Label>Opciones de Sistema</Label>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <Label htmlFor="notificaciones-email">Notificaciones por Email</Label>
                        <p className="text-sm text-gray-500">Enviar notificaciones automáticas</p>
                      </div>
                      <Switch id="notificaciones-email" defaultChecked />
                    </div>
                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <Label htmlFor="registro-publico">Registro Público</Label>
                        <p className="text-sm text-gray-500">Permitir registro sin invitación</p>
                      </div>
                      <Switch id="registro-publico" defaultChecked />
                    </div>
                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <Label htmlFor="modo-mantenimiento">Modo Mantenimiento</Label>
                        <p className="text-sm text-gray-500">Desactivar acceso temporal</p>
                      </div>
                      <Switch id="modo-mantenimiento" />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        {/* Finanzas Tab */}
        <TabsContent value="finanzas" className="mt-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <Card>
              <CardHeader>
                <CardTitle className="text-[#4C1F7A]">Configuración Financiera</CardTitle>
                <CardDescription>Gestiona comisiones y límites de la plataforma</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="comision">Comisión de Plataforma (%)</Label>
                    <Input 
                      id="comision" 
                      type="number"
                      value={comision}
                      onChange={(e) => setComision(e.target.value)}
                    />
                    <p className="text-sm text-gray-500">
                      Comisión aplicada a cada transacción
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="limite-archivo">Límite de Carga (MB)</Label>
                    <Input 
                      id="limite-archivo" 
                      type="number"
                      value={limiteArchivo}
                      onChange={(e) => setLimiteArchivo(e.target.value)}
                    />
                    <p className="text-sm text-gray-500">
                      Tamaño máximo de archivos
                    </p>
                  </div>
                </div>

                <Separator />

                <div className="space-y-2">
                  <Label htmlFor="cuenta-banco">Cuenta Bancaria Principal</Label>
                  <Input id="cuenta-banco" placeholder="ES00 0000 0000 0000 0000 0000" />
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="moneda">Moneda Principal</Label>
                    <Input id="moneda" value="USD" readOnly />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="iva">IVA/Impuestos (%)</Label>
                    <Input id="iva" type="number" defaultValue="21" />
                  </div>
                </div>

                <Separator />

                <div className="space-y-4">
                  <Label>Métodos de Pago Aceptados</Label>
                  <div className="grid grid-cols-2 gap-4">
                    {['Tarjeta de Crédito', 'Tarjeta de Débito', 'PayPal', 'Transferencia Bancaria', 'Stripe', 'Mercado Pago'].map((metodo) => (
                      <div key={metodo} className="flex items-center justify-between p-3 border rounded-lg hover:border-[#4C1F7A] transition-colors">
                        <Label htmlFor={`metodo-${metodo}`} className="cursor-pointer">
                          {metodo}
                        </Label>
                        <Switch id={`metodo-${metodo}`} defaultChecked />
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        {/* Plantillas Tab */}
        <TabsContent value="plantillas" className="mt-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <Card>
              <CardHeader>
                <CardTitle className="text-[#4C1F7A]">Plantillas de Comunicación</CardTitle>
                <CardDescription>Personaliza mensajes automáticos y certificados</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="email-bienvenida">Email de Bienvenida</Label>
                    <Button variant="outline" size="sm" onClick={handlePreview}>
                      <Eye className="w-3 h-3 mr-1" />
                      Vista Previa
                    </Button>
                  </div>
                  <Textarea 
                    id="email-bienvenida" 
                    rows={4}
                    defaultValue="Bienvenido a Vista Tutorías, {{nombre}}. Estamos encantados de tenerte en nuestra plataforma..."
                  />
                </div>

                <Separator />

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="email-pago">Confirmación de Pago</Label>
                    <Button variant="outline" size="sm" onClick={handlePreview}>
                      <Eye className="w-3 h-3 mr-1" />
                      Vista Previa
                    </Button>
                  </div>
                  <Textarea 
                    id="email-pago" 
                    rows={4}
                    defaultValue="Hemos recibido tu pago de {{monto}} para la tutoría {{tutoria}}. Tu inscripción está confirmada..."
                  />
                </div>

                <Separator />

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="certificado">Plantilla de Certificado</Label>
                    <Button variant="outline" size="sm" onClick={handlePreview}>
                      <Eye className="w-3 h-3 mr-1" />
                      Vista Previa
                    </Button>
                  </div>
                  <Textarea 
                    id="certificado" 
                    rows={4}
                    defaultValue="Se certifica que {{nombre}} ha completado satisfactoriamente la tutoría {{tutoria}} con una calificación de {{nota}}..."
                  />
                </div>

                <Separator />

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="recordatorio">Recordatorio de Clase</Label>
                    <Button variant="outline" size="sm" onClick={handlePreview}>
                      <Eye className="w-3 h-3 mr-1" />
                      Vista Previa
                    </Button>
                  </div>
                  <Textarea 
                    id="recordatorio" 
                    rows={4}
                    defaultValue="Recordatorio: Tu clase de {{tutoria}} comienza en {{tiempo}}. Enlace de conexión: {{url}}..."
                  />
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        {/* Pasarelas Tab */}
        <TabsContent value="pasarelas" className="mt-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <Card>
              <CardHeader>
                <CardTitle className="text-[#4C1F7A]">Pasarelas de Pago</CardTitle>
                <CardDescription>Configura las integraciones de pago</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${sandboxMode ? 'bg-yellow-500' : 'bg-green-500'}`} />
                    <div>
                      <Label>Modo Sandbox</Label>
                      <p className="text-sm text-gray-600">
                        {sandboxMode ? 'Actualmente en modo prueba' : 'Modo producción activo'}
                      </p>
                    </div>
                  </div>
                  <Switch 
                    checked={sandboxMode} 
                    onCheckedChange={setSandboxMode}
                  />
                </div>

                <Separator />

                <div className="space-y-4">
                  <h3 className="text-[#4C1F7A]">Stripe</h3>
                  <div className="space-y-3">
                    <div className="space-y-2">
                      <Label htmlFor="stripe-public">Public Key</Label>
                      <Input 
                        id="stripe-public" 
                        type="password"
                        placeholder="pk_test_..."
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="stripe-secret">Secret Key</Label>
                      <Input 
                        id="stripe-secret" 
                        type="password"
                        placeholder="sk_test_..."
                      />
                    </div>
                  </div>
                </div>

                <Separator />

                <div className="space-y-4">
                  <h3 className="text-[#4C1F7A]">PayPal</h3>
                  <div className="space-y-3">
                    <div className="space-y-2">
                      <Label htmlFor="paypal-client">Client ID</Label>
                      <Input 
                        id="paypal-client" 
                        type="password"
                        placeholder="YOUR_CLIENT_ID"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="paypal-secret">Secret</Label>
                      <Input 
                        id="paypal-secret" 
                        type="password"
                        placeholder="YOUR_SECRET"
                      />
                    </div>
                  </div>
                </div>

                <Separator />

                <div className="space-y-4">
                  <h3 className="text-[#4C1F7A]">Mercado Pago</h3>
                  <div className="space-y-3">
                    <div className="space-y-2">
                      <Label htmlFor="mp-public">Public Key</Label>
                      <Input 
                        id="mp-public" 
                        type="password"
                        placeholder="APP_USR_..."
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="mp-access">Access Token</Label>
                      <Input 
                        id="mp-access" 
                        type="password"
                        placeholder="APP_USR_..."
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
