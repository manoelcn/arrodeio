# 03: Empates, saída de Partida e Placar acumulado da Sessão

**What to build:** O grupo consegue conduzir uma **Sessão** completa com várias **Partidas** seguidas: registrar empates sem eliminar ninguém (com lembrete do segundo turno), abandonar uma **Partida** em andamento sem alterar pontos, acompanhar o **Placar** acumulado da **Sessão** com pontuação diferenciada por papel, iniciar uma **"Nova partida"** editando jogadores sem perder os pontos de quem continua, encerrar a **Sessão** zerando o **Placar** e encontrar os nomes da última **Sessão** já preenchidos na próxima vez que abrir o app.

**Blocked by:** 02: Ajuste de papéis, Aluado e Palpite do Aluado

**Status:** ready-for-agent

- [ ] A tela de eliminação da **Rodada** exibe o botão *"Empate — ninguém saiu"* junto de um lembrete curto da regra do segundo turno rápido entre os empatados; ao acioná-lo, nenhum jogador é eliminado e uma nova **Rodada** começa com novo sorteio de quem inicia.
- [ ] Durante uma **Partida** em andamento, existe opção (com confirmação) para encerrar/abandonar a **Partida** voltando à configuração da **Sessão** sem alterar o **Placar**.
- [ ] Ao concluir uma **Partida**, o **Placar** da **Sessão** soma: +2 pontos para todos os **Civis** (vivos ou eliminados) na vitória dos **Civis**; +10 pontos para todos os **Gaiatos** (vivos ou eliminados) na vitória dos **Gaiatos**; +6 pontos para todos os **Aluados** (vivos ou eliminados) na vitória dos **Aluados** por sobrevivência; e +6 pontos exclusivamente para o **Aluado** que acertou quando a vitória vier pelo **Palpite do Aluado**.
- [ ] O resumo de fim de **Partida** mostra os pontos ganhos por cada jogador naquela **Partida**, o **Placar** acumulado e ordenado da **Sessão** e os botões **"Nova partida"** e **"Encerrar sessão"**.
- [ ] Ao escolher **"Nova partida"**, o organizador pode adicionar ou remover jogadores (e ajustar papéis) antes de sortear de novo, mantendo intacto o **Placar** de quem permanece e iniciando novos jogadores com 0 pontos.
- [ ] Ao escolher **"Encerrar sessão"**, o **Placar** é zerado para a próxima **Sessão**.
- [ ] A lista de nomes da última **Sessão** é persistida no aparelho via `KeyValueStore` e carregada automaticamente ao reabrir o app, enquanto o **Placar** começa zerado numa nova abertura.
- [ ] Testes automatizados cobrem empates sucessivos, abandono de **Partida**, todas as regras de pontuação (inclusive com múltiplos **Aluados**), edição de jogadores entre **Partidas** preservando pontos e persistência dos nomes da última **Sessão**.
