import { useState } from 'react';
import { Modal, Icon } from './ui.jsx';

export default function MusicModal({ site, musicas, onClose }) {
  const [current, setCurrent] = useState(null);

  return (
    <Modal label="Nossa playlist" onClose={onClose} className="music-card">
        <header>
          <h3>Nossa playlist</h3>
          <button className="icon-btn" onClick={onClose} aria-label="Fechar">
            <Icon name="fechar" />
          </button>
        </header>

        {current ? (
          <iframe
            key={current.id}
            className="track-player"
            title={`${current.titulo} — ${current.artista}`}
            src={`https://open.spotify.com/embed/track/${current.id}`}
            height="152"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          />
        ) : (
          <p className="muted">Escolha uma música para tocar:</p>
        )}

        <ul className="tracks">
          {musicas.map((m, i) => (
            <li key={m.id}>
              <button className={current?.id === m.id ? 'on' : ''} onClick={() => setCurrent(m)}>
                <span className="track-n">{current?.id === m.id ? '▶' : i + 1}</span>
                <span className="track-t">
                  <strong>{m.titulo}</strong>
                  <small>{m.artista}</small>
                </span>
              </button>
            </li>
          ))}
        </ul>

        <a className="btn ghost" href={site.playlist} target="_blank" rel="noopener noreferrer">
          Abrir no Spotify
        </a>
    </Modal>
  );
}
