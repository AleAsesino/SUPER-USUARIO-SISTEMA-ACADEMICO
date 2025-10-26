export interface DashboardDTO {
  cantAdmin: number;
  cantDocente: number;
  cantEstudiante: number;
  cantInstituciones: number;
  cantTutorias: number;
  montoTotalPagosFinalizados: number;
  dataMesEstudiantes: DataMesEstudianteDTO[];
  cantTutoriaPorInstitucion: TutoriaPorInstitucionDTO[];
  cantTutoriasPorCategoria: TutoriaPorCategoriaDTO[];
}

export interface DataMesEstudianteDTO {
  anio: number;
  mes: number;
  cantidad: number;
}

export interface TutoriaPorInstitucionDTO {
  nombreInstitucion: string;
  cantidadTutorias: number;
}

export interface TutoriaPorCategoriaDTO {
  categoria: string;
  cantidadTutorias: number;
}
