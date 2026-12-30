import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { imageSize } from 'image-size';

// Lê public/fotos sozinho: basta soltar a foto na pasta que ela entra no álbum e no jogo da memória.
function fotosDaPasta() {
  const ID = 'virtual:fotos';
  const DIR = resolve(import.meta.dirname, 'public/fotos');
  return {
    name: 'fotos-da-pasta',
    resolveId: (id) => (id === ID ? '\0' + ID : null),
    load(id) {
      if (id !== '\0' + ID) return null;
      const fotos = [];
      const temMini = (nome) => existsSync(resolve(DIR, 'mini', nome)); // recorte quadrado para o jogo (opcional)
      const nomes = readdirSync(DIR).sort((a, b) => a.localeCompare(b, 'pt-BR', { numeric: true }));
      for (const nome of nomes) {
        if (/\.(heic|heif)$/i.test(nome)) this.warn(`${nome}: HEIC não abre na maioria dos navegadores. Converta para JPG ou WebP.`);
        if (!/\.(webp|jpe?g|png|avif)$/i.test(nome)) continue;
        try {
          const buf = readFileSync(resolve(DIR, nome));
          if (buf.length > 900_000) this.warn(`${nome}: ${(buf.length / 1e6).toFixed(1)} MB, pesada para o celular.`);
          const { width, height, orientation = 1 } = imageSize(buf);
          const deitada = orientation >= 5; // celular grava a rotação no EXIF
          fotos.push({ src: 'fotos/' + encodeURIComponent(nome), w: deitada ? height : width, h: deitada ? width : height, ...(temMini(nome) && { mini: 'fotos/mini/' + encodeURIComponent(nome) }) });
        } catch {
          this.warn(`${nome}: não consegui ler, ficou de fora.`);
        }
      }
      return `export default ${JSON.stringify(fotos)}`;
    },
    configureServer(server) {
      const recarrega = (arquivo) => {
        if (!resolve(arquivo).startsWith(DIR)) return;
        const mod = server.moduleGraph.getModuleById('\0' + ID);
        if (mod) server.moduleGraph.invalidateModule(mod);
        server.ws.send({ type: 'full-reload' });
      };
      server.watcher.add(DIR);
      ['add', 'change', 'unlink'].forEach((ev) => server.watcher.on(ev, recarrega));
    }
  };
}

export default defineConfig({ base: './', plugins: [react(), fotosDaPasta()] });
