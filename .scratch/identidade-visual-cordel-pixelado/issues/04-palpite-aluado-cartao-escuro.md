# 04: Palpite do Aluado com Cartão Escuro e Feedback Inline de Erro

**What to build:** Atualizar a tela de **Palpite do Aluado** para o cartão escuro *Noite do Sertão* definido no guia: cabeçalho limpo com indicador de modo (`PALPITE DO ALUADO` ou `DUELO FINAL 1×1`) e botões compactos `❓ Ajuda` e `Sair`, sprite animado do **Aluado**, pergunta destacada em *Sol de Natal*, campo de texto branco com borda *Sol de Natal* e botão tátil em *Luar do Sertão*. Quando o **Aluado** errar o palpite fora do duelo final 1×1 e a **Partida** continuar, manter a tela exibindo o aviso inline *"Errou! A palavra dos Civis continua em segredo."* (sem revelar a palavra) acompanhado do botão `"Seguir para próxima rodada"` (controlado na camada de UI, preservando o motor de regras puro).

**Blocked by:** 01: Fundações "Cordel Pixelado", Tela Inicial e Configurar Sessão; 03: Rodada, Votação e Nova Tela de Revelação do Eliminado

**Status:** ready-for-agent

- [ ] A tela de **Palpite do Aluado** renderiza o cartão escuro *Noite do Sertão* com sombra dura, sprite do **Aluado** com animação `pixelBob`, título em *Sol de Natal*, campo de texto com borda *Sol de Natal* e botão `"Confirmar Palpite"` em *Luar do Sertão*.
- [ ] Os botões compactos `❓ Ajuda` e `Sair` permanecem acessíveis no topo sem perder o texto digitado nem o estado da **Partida**.
- [ ] Ao acertar o palpite (ou ao errar no duelo final 1×1), a transição segue diretamente para o **Resumo da Partida**.
- [ ] Ao errar o palpite após eliminação (quando a **Partida** continua), a tela exibe o feedback inline *"Errou! A palavra dos Civis continua em segredo."* (sem vazar a palavra dos **Civis**) e o botão `"Seguir para próxima rodada"`, que leva à próxima **Rodada**.
- [ ] Os testes de integração de UI cobrem acerto, erro com feedback inline e continuação, erro no duelo final 1×1 e abertura de ajuda/abandono, com `typecheck` verde.
