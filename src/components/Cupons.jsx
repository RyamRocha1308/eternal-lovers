import { useState } from 'react';
import { Section, Modal } from './ui.jsx';
import { useLocalStorage, fx, waLink, beep } from '../lib.js';

export default function Cupons({ content, tone }) {
  // quantos usos restam de cada vale: começa com 2; ao restaurar, volta com 1
  const [left, setLeft] = useLocalStorage('cuponsQtd', {});
  const qty = (id) => left[id] ?? 2;
  const [pedido, setPedido] = useState(null); // vale esperando confirmação
  const allUsed = content.cupons.every((c) => qty(c.id) === 0);

  const redeem = (c) => {
    setPedido(null);
    if (qty(c.id) === 0) return;
    setLeft((l) => ({ ...l, [c.id]: (l[c.id] ?? 2) - 1 }));
    beep('win');
    fx('confetti');
    // abre o WhatsApp numa nova aba para avisar
    window.open(waLink(content.site.whatsapp, `Resgatei o vale "${c.titulo}"!`), '_blank', 'noopener');
  };

  return (
    <Section id="cupons" tone={tone} title="Vale-presente">
      <p className="intro">
        <strong>Regras:</strong> você começa com 2 de cada vale. Só pode restaurar se tiver usado todos, e aí cada vale volta com 1.
      </p>
      <div className="tickets">
        {content.cupons.map((c) => {
          const n = qty(c.id);
          const done = n === 0;
          return (
            <article key={c.id} className={'ticket' + (done ? ' used' : '')}>
              <div>
                <h3>
                  {c.titulo} <span className="qty">{n}x</span>
                </h3>
                <p>{c.descricao}</p>
              </div>
              <button className="btn" disabled={done} onClick={() => setPedido(c)}>
                {done ? 'Resgatado' : 'Resgatar'}
              </button>
            </article>
          );
        })}
      </div>
      <div className="restore">
        <button className="btn ghost" disabled={!allUsed} onClick={() => setLeft(Object.fromEntries(content.cupons.map((c) => [c.id, 1])))}>
          Restaurar cupons
        </button>
      </div>
      {pedido && (
        <Modal label="Resgatar vale" onClose={() => setPedido(null)} className="center">
          <h3>{pedido.titulo}</h3>
          <p>Resgatar agora usa 1 vale (você tem {qty(pedido.id)}) e abre o WhatsApp para me avisar.</p>
          <div className="row">
            <button className="btn" onClick={() => redeem(pedido)}>
              Resgatar
            </button>
            <button className="btn ghost" onClick={() => setPedido(null)}>
              Guardar
            </button>
          </div>
        </Modal>
      )}
    </Section>
  );
}
