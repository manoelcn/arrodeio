# 02: Entrega Secreta de Palavras com Cartão Escuro do Aluado

**What to build:** Atualizar a tela de **Entrega Secreta de Palavras** para seguir fielmente o guia "Cordel Pixelado": estado intermediário *"Passe o celular para [Nome]"* com sprite de mistério sobre fundo *Sol de Natal* e botão tátil `"Ver minha palavra"`, estado revelado de **Civil** e **Desenrolado** em cartão branco neutro com sprite de mistério e palavra destacada em *Barro Potiguar* (sem revelar o papel), e estado revelado do **Aluado** em cartão escuro *Noite do Sertão* com badge *Luar do Sertão* (`VOCÊ É O ALUADO!`), sprite animado em passos e destaque em *Sol de Natal* (`Sem palavra!`). Manter os controles compactos `❓ Ajuda` e `Sair` no cabeçalho em cordel para consulta de regras ou abandono da **Partida**.

**Blocked by:** 01: Fundações "Cordel Pixelado", Tela Inicial e Configurar Sessão

**Status:** ready-for-agent

- [ ] A tela intermediária exibe o sprite de mistério em destaque *Sol de Natal*, o nome de quem deve receber o aparelho e o botão `"Ver minha palavra"`.
- [ ] Ao revelar como **Civil** ou **Desenrolado**, o cartão branco com sombra dura exibe o sprite de mistério e a palavra secreta em destaque *Barro Potiguar*, sem qualquer indicação do papel.
- [ ] Ao revelar como **Aluado**, o cartão usa o estilo escuro *Noite do Sertão* com badge `VOCÊ É O ALUADO!`, sprite do **Aluado** com animação `pixelBob` e aviso `Sem palavra!` em *Sol de Natal*.
- [ ] O botão de avançar esconde a carta e passa para o próximo jogador (ou inicia a 1ª **Rodada** após o último jogador).
- [ ] Os botões compactos `❓ Ajuda` e `Sair` permanecem acessíveis no topo no estilo do guia, sem alterar o estado da entrega.
- [ ] Os testes de integração de UI cobrem o fluxo completo de entrega (neutro, **Aluado**, ajuda e abandono) e a checagem de tipos passa.
