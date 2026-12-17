# 05: Tela "Como jogar" acessível a qualquer momento

**What to build:** Qualquer pessoa na roda pode abrir uma tela curta, clara e visual de **"Como jogar"** explicando os papéis (**Civil**, **Gaiato** e **Aluado**), a ordem das dicas, a regra de empate, o **Palpite do Aluado**, as condições de vitória das três facções e o **Placar** — tanto a partir da tela inicial quanto durante uma **Partida** em andamento, voltando exatamente para onde o jogo estava sem perder nenhum dado.

**Blocked by:** 01: Base Expo e primeira Partida jogável (Civis vs. Gaiatos)

**Status:** ready-for-agent

- [ ] Existe acesso visível para **"Como jogar"** na tela inicial e durante uma **Partida** em andamento.
- [ ] O conteúdo explica de forma simples e fiel ao glossário: os papéis **Civil**, **Gaiato** e **Aluado**, a regra de o **Aluado** não começar a 1ª **Rodada**, votação aberta e empate com segundo turno, **Palpite do Aluado**, condições de vitória das três facções (incluindo duelo `1 Gaiato × 1 Aluado`) e a tabela do **Placar**.
- [ ] Abrir e fechar **"Como jogar"** no meio de uma **Partida** (seja na entrega de palavras, na **Rodada** ou no **Palpite do Aluado**) preserva 100% do estado atual sem revelar informações secretas de nenhum jogador.
- [ ] Teste automatizado de UI verifica a abertura e fechamento de **"Como jogar"** a partir da tela inicial e durante uma **Partida** ativa mantendo o estado intacto.
