# Academy Fit

Landing page de uma academia, com uma experiência de entrada em vídeo controlada por scroll: a "porta" abre conforme o usuário rola a página, revelando um menu e uma mensagem de boas-vindas.

## Tecnologias usadas

- **HTML5** — estrutura semântica da página (`index.html`).
- **CSS3** — estilização, layout com Flexbox/Grid, variáveis CSS, animações via `@keyframes` e media queries para responsividade (`styles.css`).
- **JavaScript (Vanilla)** — toda a lógica de interação, sem frameworks (`script.js`).
- **[GSAP](https://gsap.com/) (GreenSock Animation Platform)** — biblioteca de animação usada para timelines, transições e contagem numérica animada.
- **GSAP ScrollTrigger** — plugin do GSAP responsável por sincronizar animações e o scrub de vídeo com o progresso de rolagem da página.
- **Google Fonts** — fontes `Anton` (títulos de destaque) e `Space Grotesk` (texto geral).
- **Python** (`http.server` / `socketserver`) — servidor HTTP simples (`serve.py`) para rodar o site localmente durante o desenvolvimento.

## Como rodar localmente

```bash
python serve.py
```

O site ficará disponível em `http://localhost:8765`.

## Estrutura do projeto

```
├── index.html      # Estrutura da página
├── styles.css       # Estilos e animações CSS
├── script.js        # Lógica de scroll, vídeo e animações GSAP
├── serve.py          # Servidor local para desenvolvimento
└── assets/           # Imagens e vídeos usados no site
```
