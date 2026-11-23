# graphify
- **graphify** (`.claude/skills/graphify/SKILL.md`) - any input to knowledge graph. Trigger: `/graphify`
When the user types `/graphify`, use the installed graphify skill or instructions before doing anything else.

# Estrutura do projeto (por mundos)

Cada mascote tem o seu mundo. Os jogos de um mundo vivem dentro da pasta desse mundo.

| Mundo | Mascote | Jogos (id da rota) |
|---|---|---|
| `mundos/sapo/` | Sapo construtor (Ilha do Sapo) | Matemática e Lógica (`matematica`) |
| `mundos/panda/` | Panda jardineiro | Português (`portugues`); a seguir, Ciências e Natureza |
| `mundos/coruja/` | Coruja | Detetive das Profissões (`detetive`) |
| `mundos/tartaruga/` | Tartaruga | Memória (`memoria`), Horas e Rotinas (`horas`) |

```
src/
  App.jsx, main.jsx, index.css
  comum/                 tudo o que é partilhado
    componentes/         Moldura, BotaoVoltar, BotaoSom, ContadorEstrelas, Definicoes, Festa,
                         FimDeJogo, BalaoMascote, DedoFantasma, ImagemPalavra, useJogo,
                         useProgresso, Guarda, demonstracao/ (instruções com painéis), ...
    audio/               música, efeitos e volume
    estrelas.js
    progresso/           config.js (jogos, mascotes, níveis, peças) e o progresso guardado
    sorteio/             baralho.js, rodizio.js, recentes.js (sorteios usados por vários jogos)
    imagens/             icones_gerais/, icones_jogo/, icones_objetivo/, mascotes/, niveis/, fundos
    sons/                efeitos (certo, erro, estrela...) e musica-inicio.m4a
  paginas/               ecrãs partilhados: home, mascotes, niveis, jogos, objetivo, construcao
  mundos/<mascote>/
    mapa.js              o mapa do mundo (pedras, níveis, cores): o ecrã é o genérico
                         comum/componentes/mapaMundo/ (rota /mundo/<mascote>; ligar no App.jsx
                         e com `mundo:` na mascote do config.js)
    jogos/<jogo>/        os ecrãs do jogo (.jsx, .module.css) e as instruções
    jogos/<jogo>/regras/ a lógica do jogo, sem ecrã, com os testes (*.test.js) ao lado
    dados/               os .json do mundo
    imagens/             as imagens do mundo
    sons/                a música e os sons do mundo
imagens-originais/       imagens grandes originais (fora de src/, não entram na app)
sons-originais/          sons originais (fora de src/, não entram na app)
```

## Regras

- **O código de um mundo nunca importa ficheiros de outro mundo.** O que for preciso em mais de um mundo vai para `comum/`.
- `comum/` e `paginas/` não importam ficheiros de `mundos/`. As exceções são o `App.jsx`, que liga as rotas aos jogos, e as imagens partilhadas (ícones dos jogos e dos projetos), que estão em `comum/imagens/`.
- As regras ficam em `regras/`, numa subpasta à parte dos ecrãs. No Windows o sistema de ficheiros não distingue maiúsculas de minúsculas: `Horas.jsx` e `horas.js` na mesma pasta trocavam-se nos imports.
- Os ficheiros de um mundo (código, imagens, sons, dados e testes) ficam dentro da pasta desse mundo.
- Não guardar versões repetidas de imagens ou sons dentro de `src/`: as imagens usam `.webp` (ou `.png` nos ícones) e as músicas usam `.m4a`. Os originais vão para `imagens-originais/` ou `sons-originais/`.
- Antes de dar uma mudança por terminada, correr `npm run build` e `npm test`.
