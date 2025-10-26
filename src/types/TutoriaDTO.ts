export interface TutoriaDTO {
  idTutoria: number;
  nombreTutoria: string;
  nombreDocente: string;
  apellidoPaterno: string;
  apellidoMaterno: string;
  nombreInstitucion: string;
  categoria: string;
  fechaInicio: string; // ISO string (ej: "2025-10-24T14:07:45.111Z")
  fechaFinalizacion: string;
  modalidad: string;
  cantActualInscritos: number;
  cantMaxInscritos: number;
  estado: string;
}
