export interface AdminInstitucionalDTO {
  idAdminInstitucional: number;
  nombre: string;
  apellidoPaterno: string;
  apellidoMaterno: string;
  fechaNacimiento: string; // formato "YYYY-MM-DD"
  celular: string;
  email: string;
  idiomaPreferido: string;
  fechaRegistro: string; // formato ISO 8601 "YYYY-MM-DDTHH:mm:ss.sssZ"
  urlImage: string;
  imagenPublicId: string;
  cargo: string;
}
