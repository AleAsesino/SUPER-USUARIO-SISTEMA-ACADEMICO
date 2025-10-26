export interface PagoDTO {
  idPago: number;
  fechaCreacion: string; // ISO string, por ejemplo "2025-10-24T20:11:43.634Z"
  monto: number;
  estadoPago: string;
  metodoPago: string;
  idTransacExt: string;
  nombreTutoria: string;
  nombreInstitucion: string;
  nombreEstudiante: string;
  apellidoPaterno: string;
  apellidoMaterno: string;
}
