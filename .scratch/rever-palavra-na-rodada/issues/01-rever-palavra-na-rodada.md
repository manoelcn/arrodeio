# 01: Rever palavra ou papel durante a Rodada

**What to build:** Permitir que qualquer jogador vivo consulte novamente a própria palavra secreta ou o papel de **Aluado** durante uma **Rodada**, de forma privada e ilimitada, mantendo o motor de regras da **Partida** intacto. A entrega inicial passa a avisar que é possível consultar de novo na **Rodada**, e a tela da **Rodada** ganha o botão secundário `"Rever minha palavra"` logo abaixo de `"COMEÇA A DICA"`, abrindo uma tela dedicada de três passos (seleção apenas entre **jogadores vivos** → confirmação de privacidade → cartão revelado idêntico ao da entrega inicial) com retorno direto para a **Rodada** ao esconder o segredo e estado estritamente efêmero (nunca persistido).

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [x] Na entrega inicial de palavras, o lembrete para **Civil** e **Desenrolado** é atualizado para *"Memorize sua palavra — se esquecer, dá para consultar de novo na rodada."* e o botão `"Rever minha palavra"` não é exibido durante essa fase.
- [x] Na tela da **Rodada**, o botão secundário `"Rever minha palavra"` aparece logo abaixo do cartão `"COMEÇA A DICA"` (acima da grade de eliminação), visualmente separado das ações de eliminação e mantendo a barra superior intacta (`RODADA`, `❓ Ajuda` e `Sair`).
- [x] Ao tocar em `"Rever minha palavra"`, abre-se uma tela dedicada (mantendo a barra superior da **Partida**) exibindo exclusivamente os **jogadores vivos** na **Partida** (jogadores já eliminados em rodadas anteriores não aparecem) e um botão `"Voltar para a rodada"` que retorna à tela da **Rodada**.
- [x] Ao selecionar um jogador na lista, exibe-se a tela de privacidade (`"Só [Nome] pode olhar a tela agora..."`) com o botão principal `"Ver minha palavra"` e o botão secundário `"Voltar"`, que retorna à lista de jogadores vivos sem revelar o segredo.
- [x] Ao tocar em `"Ver minha palavra"`, **Civil** e **Desenrolado** veem o mesmo cartão neutro da entrega inicial exibindo apenas a palavra secreta (sem revelar o papel), enquanto **Aluado** vê o mesmo cartão escuro *Noite do Sertão* (`"VOCÊ É O ALUADO!"` e `"Sem palavra!"`).
- [x] Ao tocar em `"Esconder e voltar"` no cartão revelado, o segredo é ocultado e o fluxo retorna diretamente para a tela da **Rodada**, preservando intactos o número da **Rodada**, quem começa a dica, eventual aviso de empate anterior e a lista de jogadores vivos.
- [x] A reconsulta funciona livremente quantas vezes forem necessárias (para o mesmo jogador ou para jogadores diferentes na mesma **Rodada**), sem limites nem indicadores visuais, mantendo `❓ Ajuda` e `Sair` operacionais na barra superior e sem persistir o estado de reconsulta em armazenamento local.
- [x] O visual dos cartões de privacidade e revelação é compartilhado entre a entrega inicial e a reconsulta, respeitando a identidade *"Cordel Pixelado"*.
- [x] A suíte de integração de UI na fronteira raiz do aplicativo cobre todo o fluxo de ponta a ponta (**Civil**, **Desenrolado**, **Aluado**, filtro de jogadores vivos após eliminação, botões de retorno, múltiplas consultas, `❓ Ajuda` e `Sair`, e texto atualizado na entrega inicial), e todos os testes existentes e a checagem de tipos TypeScript passam integralmente.
