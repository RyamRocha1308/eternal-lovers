import daPasta from 'virtual:fotos';
import content from './content/content.json';

// Primeiro a ordem do content.json; depois, o que mais houver na pasta.
const porSrc = new Map(daPasta.map((f) => [f.src, f]));
const listadas = content.galeria.filter((g) => porSrc.has(g.src)).map((g) => ({ ...porSrc.get(g.src), legenda: g.legenda }));
const jaListadas = new Set(listadas.map((f) => f.src));

export const fotos = [...listadas, ...daPasta.filter((f) => !jaListadas.has(f.src)).map((f) => ({ ...f, legenda: 'Nós dois' }))];

export function embaralhar(lista) {
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Sorteia n fotos sem juntar duas quase iguais (memoria.parecidas), a não ser que faltem fotos.
export function sortearFotos(n, parecidas = []) {
  const escolhidas = [];
  const reserva = [];
  const gruposUsados = new Set();
  for (const f of embaralhar(fotos)) {
    const g = parecidas.findIndex((grupo) => grupo.includes(f.src));
    if (g >= 0 && gruposUsados.has(g)) reserva.push(f);
    else {
      escolhidas.push(f);
      if (g >= 0) gruposUsados.add(g);
    }
  }
  return [...escolhidas, ...reserva].slice(0, n);
}
