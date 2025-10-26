export interface PerfilDTO {
  idAdministrador: number;
  nombre: string;
  apellidoPaterno: string;
  apellidoMaterno: string;
  fechaNacimiento: string; // formato ISO (YYYY-MM-DD)
  celular: string;
  email: string;
  idiomaPreferido: string;
  urlImage: string;
}
