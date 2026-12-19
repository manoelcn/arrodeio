# 03: Rodada, Votação e Nova Tela de Revelação do Eliminado

**What to build:** Alinhar a tela de **Rodada e Votação** ao guia "Cordel Pixelado" — cabeçalho leve sobre fundo de cordel (`RODADA 0N`, `❓ Ajuda` em *Sol de Natal* e `Sair` em branco com texto vermelho), cartão de destaque *Sol de Natal* indicando quem começa a dica no sentido horário, grade de 2 colunas de jogadores vivos com cartões brancos de sombra dura, caixa tracejada de lembrete do segundo turno com botão `"Empate — ninguém saiu"`, e remoção do antigo banner inline de última eliminação. Introduzir a nova tela dedicada de **Revelação do Eliminado** (controlada na camada de UI, mantendo o motor de regras puro intacto) exibida após toda eliminação confirmada, com sprite grande animado do papel revelado (sobre fundo *Noite do Sertão* para **Aluado** e sobre cordel para os demais), badge `ERA CIVIL` / `ERA DESENROLADO` / `ERA ALUADO`, frase curta de impacto e botão principal com rótulo contextual conforme o próximo passo da **Partida**.

**Blocked by:** 01: Fundações "Cordel Pixelado", Tela Inicial e Configurar Sessão

**Status:** ready-for-agent

- [ ] A tela de **Rodada** usa cabeçalho em cordel com número da **Rodada**, `❓ Ajuda` e `Sair`, cartão de quem começa em *Sol de Natal* com sombra dura, grade de 2 colunas com sombra dura e caixa tracejada de empate.
- [ ] O antigo banner inline de última eliminação no topo da tela de **Rodada** é removido.
- [ ] Toda eliminação confirmada no modal abre a tela dedicada de **Revelação do Eliminado** exibindo nome, sprite grande animado, badge `ERA [PAPEL]` e frase de impacto.
- [ ] O botão principal da tela de **Revelação do Eliminado** exibe o CTA correspondente ao próximo passo já calculado pelo motor: `"Continuar"` (próxima **Rodada**), `"Ir para o Palpite do Aluado →"` (**Aluado** eliminado com direito a palpite), `"Ir para o Duelo Final →"` (eliminação que leva a 1 **Desenrolado** × 1 **Aluado** sem **Civis**) ou `"Ver Resultado Final →"` (eliminação que encerra a **Partida**).
- [ ] O motor de regras da **Partida** permanece inalterado (sem novas fases de domínio), mantendo a suíte unitária do motor intacta.
- [ ] Os testes de integração de UI cobrem a **Rodada**, o empate, a confirmação de eliminação e a tela de **Revelação do Eliminado** em todos os desfechos, com `typecheck` verde.
