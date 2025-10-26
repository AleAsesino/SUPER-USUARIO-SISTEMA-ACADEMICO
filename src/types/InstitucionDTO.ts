export interface InstitucionDTO {
  idInstitucion: number;
  nombre: string;
  pais: string;
  idiomaBase: string;
  email: string;
  website: string;
  urlImage: string;
  descripcion: string;
  cantidadCursosDispo: number;
  estado: boolean;
  imagenPublicId: string;
  fechaRegistro: string; // ISO string (por ejemplo: "2025-10-25T23:11:22.605Z")
  ciudad: string;
  direccion: string;
  telefono: string;
}
