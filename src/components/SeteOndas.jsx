import { Section } from './ui.jsx';
import { useLocalStorage, fx, toast, beep } from '../lib.js';

export default function SeteOndas({ content, tone }) {
  const ondas = content.anoNovo.seteOndas;
  const [n, setN] = useLocalStorage('ondas-2027', 0);
  const fim = n >= ondas.length;

  const pular = () => {
    if (fim) return setN(0);
    setN(n + 1);
    beep(n + 1 === ondas.length ? 'win' : 'hit');
    if (n + 1 === ondas.length) {
      fx('confetti');
      toast('Sete ondas puladas. Agora é só viver.');
    }
  };

  return (
    <Section id="ondas" tone={tone} title="Sete ondas, sete pedidos" intro="Na virada a gente pula sete ondas. Pula aqui comigo: cada uma guarda um pedido meu para nós dois.">
      <ol className="ondas">
        {ondas.map((texto, i) => (
          <li key={i} className={i < n ? 'pulada' : ''} style={{ '--i': i }}>
            <span className="onda-n">{i + 1}</span>
            <span aria-live="polite">{i < n ? texto : ''}</span>
          </li>
        ))}
      </ol>
      <button className="btn" onClick={pular}>
        {fim ? 'Pular tudo de novo' : `Pular a ${n + 1}ª onda`}
      </button>
    </Section>
  );
}
