<div align="center">
  <img src="assets/icon.png" alt="Arrodeio" width="120" />

  <h1>Arrodeio</h1>

  <p>
    <a href="https://manoelcn.github.io/arrodeio/">🌐 Site oficial</a> •
    <a href="https://github.com/manoelcn/arrodeio/releases/latest">🤖 Baixar APK (Android)</a>
  </p>
</div>

## 📖 Sobre o projeto

O **Arrodeio** nasceu de uma vontade simples: jogar *Impostor (Undercover)* com amigos e família sem esbarrar em anúncios a cada rodada, pacotes de palavras pagos, exigência de cadastro ou dependência de internet.

---

## 📱 Telas

<div align="center">
  <table>
    <tr>
      <td align="center">
        <img src="docs/screenshots/01-inicio.png" alt="Tela inicial do Arrodeio" width="190" /><br />
        <sub><strong>Início</strong></sub>
      </td>
      <td align="center">
        <img src="docs/screenshots/02-sessao.png" alt="Configuração da Sessão e distribuição de papéis" width="190" /><br />
        <sub><strong>Nova Sessão</strong></sub>
      </td>
      <td align="center">
        <img src="docs/screenshots/03-revelacao.png" alt="Revelação da palavra secreta" width="190" /><br />
        <sub><strong>Palavra Secreta</strong></sub>
      </td>
      <td align="center">
        <img src="docs/screenshots/04-rodada.png" alt="Rodada de dicas e votação" width="190" /><br />
        <sub><strong>Rodada & Votação</strong></sub>
      </td>
    </tr>
  </table>
</div>

---

## 🌵 Como funciona

Em cada **Partida**, o aplicativo sorteia um **Par de Palavras** relacionadas (como *Tapioca* e *Cuscuz*) e distribui secretamente os papéis entre **três grupos independentes** que nunca vencem juntos:

| | Papel | O que recebe | Objetivo | Pontos na vitória |
| :---: | :--- | :--- | :--- | :---: |
| <img src="assets/sprites/civil.svg" alt="Civil" width="32" /> | **Civil** | A palavra principal (igual para todos os Civis), sem saber qual é o seu papel. | Eliminar todos os Desenrolados e Aluados. | **+2** |
| <img src="assets/sprites/desenrolado.svg" alt="Desenrolado" width="32" /> | **Desenrolado** | Uma palavra parecida com a dos Civis, sem saber qual é o seu papel. | Sobreviver até ser o único grupo capaz de vencer. | **+10** |
| <img src="assets/sprites/aluado.svg" alt="Aluado" width="32" /> | **Aluado** | Nenhuma palavra — sabe que é Aluado desde o início. | Sobreviver ou acertar a palavra dos Civis no **Palpite do Aluado**. | **+6** |

> **Palpite do Aluado:** sempre que um Aluado é eliminado — ou em um duelo final 1×1 contra um Desenrolado sem Civis vivos —, ele tem uma chance de digitar a palavra dos Civis no aparelho. Se acertar, leva a vitória na hora.

---

## 🕹️ Como jogar

1. **Monte a galera:** cadastre de 3 a 16 jogadores e ajuste os papéis (e se o Aluado pode começar a 1ª Rodada) como preferir.
2. **Passe o celular em segredo:** cada pessoa revela sua palavra (Civis e Desenrolados não sabem qual papel pegaram; apenas o Aluado sabe que está sem palavra).
3. **Dê sua dica:** o app sorteia quem começa e a galera segue dando uma dica curta sobre sua palavra — quem esquecer pode consultar a própria palavra novamente em segredo durante a Rodada.
4. **Vote e revele:** a galera decide abertamente quem eliminar. Se sair um Aluado, ele ganha a chance de virar o jogo no **Palpite do Aluado**!

---

## ✨ Funcionalidades

- **100% offline, um único aparelho:** feito para jogar com a galera em qualquer lugar, sem depender de conexão.
- **De 3 a 16 jogadores:** sugestão automática de papéis conforme o tamanho do grupo, com ajuste manual e opção de permitir ou impedir que o Aluado comece a 1ª Rodada.
- **Banco único de 125+ Pares de Palavras em PT-BR:** palavras do dia a dia brasileiro sem lado fixo (o app sorteia qual vai para Civis e qual vai para Desenrolados), com a lista oculta por padrão para evitar spoilers e cadastro local de novos pares direto no aparelho.
- **Reconsulta secreta na Rodada:** esqueceu sua palavra no meio do debate? Qualquer jogador vivo pode rever sua palavra ou papel em segredo durante a Rodada.
- **Sessão e Placar contínuos:** jogue várias Partidas seguidas mantendo os nomes cadastrados e o Placar acumulado.
- **Votação com desempate:** suporte a segundo turno quando a votação da galera empata, além de registro de empate sem eliminação.

---

## 🚀 Começando

### Pré-requisitos

- Node.js 24+ e `npm`
- Aplicativo **Expo Go** no Android ou iOS (para testar no celular físico), ou emulador configurado

### Instalação e execução

```bash
# Clone o repositório
git clone https://github.com/manoelcn/arrodeio.git
cd arrodeio

# Instale as dependências
npm install

# Inicie o servidor de desenvolvimento Expo
npm start
```

Com o Expo rodando, escaneie o QR Code no **Expo Go** ou abra diretamente em uma plataforma:

```bash
npm run android   # Abre no Android
npm run ios       # Abre no iOS
npm run web       # Abre no navegador
```

### Qualidade e testes

```bash
npm run typecheck # Checagem de tipos com TypeScript
npm test          # Executa a suíte de testes com Jest
```

---

## 🛠️ Tecnologias

- **React Native** + **Expo** + **TypeScript**

---

## 🗂️ Estrutura do projeto

O motor de regras é mantido puro e desacoplado da interface para facilitar testes unitários e manter a evolução simples em Android, iOS e Web:

```text
arrodeio/
├── assets/               # Ícones do app e sprites 16×16 em SVG
├── docs/
│   ├── adr/              # Architecture Decision Records
│   ├── screenshots/      # Capturas de tela usadas na documentação
│   └── design-guide.html # Guia visual e protótipos de tela
├── site/                 # Landing page publicada no GitHub Pages
├── src/
│   ├── boundaries/       # Abstrações testáveis (armazenamento e aleatoriedade)
│   ├── components/       # Componentes reutilizáveis da interface
│   ├── game/             # Motor puro de regras, Placar e 125 Pares de Palavras embutidos
│   ├── hooks/            # Hooks de estado da Sessão, Partida e Pares de Palavras
│   ├── screens/          # Telas do fluxo completo do jogo
│   ├── storage/          # Persistência local via AsyncStorage
│   └── theme/            # Tokens de cores, tipografia e espaçamento
├── App.tsx               # Ponto de entrada do aplicativo
└── GLOSSARY.md           # Vocabulário oficial do domínio
```

---

## 📚 Documentação

- [**Glossário do Domínio**](GLOSSARY.md) — termos oficiais usados no código, na interface e na documentação.
- [**Guia Visual**](docs/design-guide.html) — paleta, tipografia, sprites 16×16 e protótipos de tela.
- [**ADR 0001 — Stack React Native + Expo**](docs/adr/0001-react-native-expo-stack.md) — por que escolhemos Expo e TypeScript.
- [**ADR 0002 — Três Grupos Separados**](docs/adr/0002-three-separate-groups.md) — por que Civis, Desenrolados e Aluados nunca vencem juntos.

---

## 🤝 Como contribuir

Contribuições são muito bem-vindas — seja adicionando novos Pares de Palavras, melhorando acessibilidade, corrigindo bugs ou enviando melhorias no código!

1. Faça um fork do projeto.
2. Crie uma branch curta a partir da `main` seguindo o padrão `tipo/descricao` (ex.: `feat/novos-pares-nordeste`).
3. Consulte o [`GLOSSARY.md`](GLOSSARY.md) para manter a terminologia consistente e o [`docs/design-guide.html`](docs/design-guide.html) ao alterar telas ou componentes.
4. Garanta que a checagem de tipos e os testes estão passando:
   ```bash
   npm run typecheck && npm test
   ```
5. Abra um **Pull Request** descrevendo sua mudança.

---

## 📄 Licença

Distribuído sob a licença **MIT**. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.
