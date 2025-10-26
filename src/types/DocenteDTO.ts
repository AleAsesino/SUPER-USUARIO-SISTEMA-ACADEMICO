export interface DocenteDTO {
  idDocente: number;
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
  especialidad: string;
  experiencia: number;
}
