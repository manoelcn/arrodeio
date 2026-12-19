# 07: Como Jogar Dual (Tela Cheia no Início + Modal Compacto na Partida)

**What to build:** Implementar a apresentação dupla de **Como jogar** definida no guia: quando acessado a partir da **Tela Inicial**, abrir como uma tela cheia dedicada (com cabeçalho em cordel `← Início` e `COMO JOGAR` e 3 cartões objetivos explicando passa-celular, dicas/votação e condições de vitória); quando acionado pelo botão `❓ Ajuda` durante uma **Partida** em andamento (**Entrega de Palavras**, **Rodada** ou **Palpite do Aluado**), abrir como um modal compacto centralizado em papel de cordel sobre fundo escurecido, com os resumos dos três papéis, regra de empate e botão `"Voltar pra partida"`, eliminando botões duplicados de fechamento e preservando integralmente o estado da **Partida**.

**Blocked by:** 01: Fundações "Cordel Pixelado", Tela Inicial e Configurar Sessão

**Status:** ready-for-agent

- [ ] A partir da **Tela Inicial**, tocar em `"❓ Como jogar"` navega para a tela cheia dedicada de **Como jogar** com cabeçalho `← Início` e os 3 cartões de resumo.
- [ ] Durante qualquer etapa da **Partida** (`❓ Ajuda`), abre-se um modal compacto centralizado em papel de cordel com borda grossa e sombra dura sobre fundo escurecido, com botão `"Voltar pra partida"` (e botão `✕` único no topo do modal, sem cabeçalho redundante).
- [ ] Abrir e fechar o modal de **Como jogar** durante a **Partida** preserva integralmente a fase atual, os jogadores, a **Rodada** e qualquer estado em andamento.
- [ ] Os testes de integração de UI verificam tanto a navegação em tela cheia pelo Início quanto a abertura/fechamento em modal durante a **Partida**, com `typecheck` verde.
