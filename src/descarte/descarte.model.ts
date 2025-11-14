export interface DescartePonto {
  id: number;
  nome: string;
  bairro: string;
  tipoLocal: 'publico' | 'privado';
  categoriasAceitas: string[];
  latitude: number;
  longitude: number;
}

export interface RegistroDescarte {
  id: number;
  usuario: string;
  pontoId: number;
  tipoResiduo: string;
  data: Date;
}
