export interface UsuarioDTO {
  idUsuario: number;
  nombreCompleto: string;
  rol: string;
  email: string;
  idiomaPreferido: string;
  fechaRegistro: string; // ISO string, puedes parsearlo con new Date() si lo necesitas
  estado: string;
  urlImage: String;
}

