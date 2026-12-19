# 05: Resumo da Partida e Placar da Sessão

**What to build:** Alinhar a tela de **Resumo da Partida e Placar** ao guia "Cordel Pixelado": substituir o topo reto por um banner arredondado com borda escura, sombra dura, cor da facção vencedora (**Civis**, **Desenrolados** ou **Aluados**), sprite da facção vencedora em moldura translúcida e motivo da vitória; exibir os dois cartões de palavras reveladas (`PALAVRA CIVIS` e `PALAVRA DESENROLADOS`, exibindo `—` quando não houver **Desenrolado**); estilizar o cartão `PLACAR DA SESSÃO` ordenado com sombra dura, destaque dos pontos ganhos na **Partida** e papel de cada jogador; e manter o rodapé tátil com `"Encerrar sessão"` e `"Nova partida"`.

**Blocked by:** 01: Fundações "Cordel Pixelado", Tela Inicial e Configurar Sessão

**Status:** ready-for-agent

- [ ] O banner de vitória é um cartão arredondado com borda escura, sombra dura, cor da facção vencedora, sprite correspondente e texto do motivo da vitória.
- [ ] Os dois cartões de palavras reveladas exibem `PALAVRA CIVIS` e `PALAVRA DESENROLADOS` (com `—` quando a **Partida** não teve **Desenrolado**).
- [ ] O cartão `PLACAR DA SESSÃO` exibe os jogadores ordenados com posição, nome, papel real, pontos ganhos na **Partida** (`+N`) e total acumulado, usando sombra dura consistente.
- [ ] O rodapé oferece os botões táteis `"Encerrar sessão"` (zerando o **Placar** e voltando ao Início) e `"Nova partida"` (mantendo a **Sessão** e o **Placar**).
- [ ] Os testes de integração de UI validam o resumo e o **Placar** para vitórias das três facções, com `typecheck` verde.
