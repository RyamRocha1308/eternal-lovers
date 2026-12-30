import { useState } from 'react';
import { sha256, useLocalStorage, beep } from '../lib.js';
import Fogos from './Fogos.jsx';

export default function Portal({ site, onUnlock, serving }) {
  const [value, setValue] = useState('');
  const [tries, setTries] = useLocalStorage('tries', 0);
  const [msg, setMsg] = useState('');
  const [started, setStarted] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    // aceita só os números (21/04/26) ou a senha digitada como texto
    const tentativas = await Promise.all([sha256(value.replace(/\D/g, '') || value), sha256(value)]);
    if (tentativas.includes(site.senhaHash)) {
      beep('whistle');
      onUnlock();
      return;
    }
    beep('fail');
    const n = tries + 1;
    setTries(n);
    const dica = site.dicas[Math.min(n - 1, site.dicas.length - 1)];
    setMsg(n >= 3 ? `Ainda não! ${dica}` : `Quase! ${dica}`);
    setValue('');
  };

  return (
    <div className={'hero portal' + (serving ? ' serving' : '')} data-tone="night">
      <Fogos />
      <div className="mar" aria-hidden="true" />
      <div className="hero-in">
        <h1>Eternal Lovers</h1>
        <p className="hero-sub">Você, o mar e eu.</p>
        {!started ? (
          <button className="btn" onClick={() => setStarted(true)}>
            Toque para entrar
          </button>
        ) : (
          <form className="portal-form" onSubmit={submit}>
            <label htmlFor="senha">{site.perguntaSenha}</label>
            <input id="senha" autoFocus inputMode="text" autoComplete="off" value={value} onChange={(e) => setValue(e.target.value)} placeholder="DDMMAA" />
            <button className="btn" type="submit" disabled={!value || serving}>
              Entrar
            </button>
            <p className="portal-msg" role="status">
              {msg}
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
