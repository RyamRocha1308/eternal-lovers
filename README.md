# Eternal Lovers, edição Ano-Novo

Site-presente em React (Vite). Sem backend: tudo que ela marca (cupons, favoritas, bucket list, recordes) fica no `localStorage` do aparelho dela.

## Rodar

```
npm install
npm run dev      # http://localhost:5173 (também na rede, para testar no celular)
npm run build    # gera dist/
```

## Personalizar (tudo em `src/content/content.json`)

- `site`: nomes, data de início, WhatsApp (`55DDDNÚMERO`), playlist/música do Spotify, próximo encontro.
- **Senha**: padrão `210426`. Para trocar: `npm run hash -- 150324` e cole o resultado em `site.senhaHash`. (É só uma portinha de brincadeira — o hash fica no código.)
- **Fotos**: solte em `public/fotos/` (JPG, PNG ou WebP; HEIC não; arquivos com nome `WhatsApp...` não vão para o Git, renomeie depois de recortar) e elas entram sozinhas no álbum e no jogo da memória no próximo build. `galeria` só define a ordem e a descrição. `public/fotos/mini/` guarda recortes quadrados opcionais, com o mesmo nome da foto, usados no jogo. Os arquivos originais ficam em `fotos-originais/`, fora do Git e do site.
- **Ano-Novo** (`anoNovo`): hora da virada, mensagem depois da meia-noite e os sete pedidos das ondas.
- **Jogo da memória**: 10 pares sorteados da pasta a cada partida. `memoria.parecidas` lista fotos quase iguais, que nunca caem juntas.
- `datasImportantes` (opcional): datas suas que aparecem no calendário do próximo encontro, ex. `{ "data": "10-05", "nome": "Aniversário da Sofya" }` (MM-DD = todo ano; AAAA-MM-DD = uma vez).
- Cartas com `liberaEm` (data ISO) só abrem a partir dessa data; `audio` aceita um mp3 em `public/audio/`.
- Os `detalhe` da linha do tempo que ainda começam com "Escreva aqui" ou "Conte a história" não aparecem no site; quando você escrever, eles aparecem.
- `public/og-image.jpg` (1200×630) = prévia do link no WhatsApp. `public/icons/icon-192.png` e `icon-512.png` = ícones do PWA.

## Easter eggs
Tocar no céu da abertura 7× (cada toque solta um fogo) · digitar `AMO` · digitar `MAR` · Konami code.

## Deploy
Netlify/Vercel/Cloudflare Pages: build `npm run build`, pasta `dist`. Para proteção real, use a senha da hospedagem.
