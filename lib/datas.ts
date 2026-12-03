const SEMANA = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
const MESES = [
  'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
];

function paraData(iso: string) {
  const [a, m, d] = iso.split('-').map(Number);
  return new Date(a, m - 1, d);
}

export function hojeISO() {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** "3 de dezembro" */
export function diaMes(iso: string) {
  const d = paraData(iso);
  return `${d.getDate()} de ${MESES[d.getMonth()]}`;
}

/** "quarta-feira" */
export function diaSemana(iso: string) {
  return SEMANA[paraData(iso).getDay()];
}

/** "Hoje", "Ontem" ou "quarta-feira" */
export function rotuloRelativo(iso: string) {
  const hoje = paraData(hojeISO()).getTime();
  const dias = Math.round((hoje - paraData(iso).getTime()) / 86400000);
  if (dias === 0) return 'Hoje';
  if (dias === 1) return 'Ontem';
  const s = diaSemana(iso);
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** "03/12" */
export function curta(iso: string) {
  const [, m, d] = iso.split('-');
  return `${d}/${m}`;
}
