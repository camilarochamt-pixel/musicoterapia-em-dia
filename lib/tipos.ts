export type Artigo = {
  id: string;
  data: string; // AAAA-MM-DD em que entrou no resumo
  tema: string;
  titulo: string;
  titulo_pt?: string;
  autores: string;
  revista: string;
  ano: string;
  tipo_estudo: string;
  link: string;
  resumo: string;
};

export type Destaque = {
  ordem: number;
  titulo: string;
  estudo?: string; // tipo de estudo, ex.: "ensaio clínico randomizado"
  participantes?: string; // ex.: "105 participantes"
  texto: string;
  artigo_id?: string;
};

export type Dia = {
  data: string;
  intro: string;
  destaques: Destaque[];
  notas: string[];
  artigos: Artigo[];
};

export type Feed = {
  atualizado_em: string;
  dias: Dia[];
};
