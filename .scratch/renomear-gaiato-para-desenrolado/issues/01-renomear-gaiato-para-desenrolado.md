# 01: Renomear papel Gaiato para Desenrolado de ponta a ponta

**What to build:** Todo o fluxo do Arrodeio — configuração da **Sessão** e distribuição de papéis (incluindo rótulos de acessibilidade e mensagens de validação), revelação do papel na eliminação de **Rodada**, duelo final 1×1 no **Palpite do Aluado**, resumo da **Partida**, pontuação no **Placar** e modal **"Como jogar"** — passa a usar **Desenrolado** / **Desenrolados** por extenso, com o modelo de domínio, tema e suítes de teste totalmente alinhados ao vocabulário atual do glossário e sem referências residuais ao termo antigo no código ativo.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [x] Todos os identificadores de domínio que representavam o antigo papel (papel, facção, contagem/distribuição de papéis, palavra da facção no estado da **Partida**, motivos de vitória, constante de pontuação e tokens de cor do distintivo no tema) passam a usar `desenrolado` / `desenrolados`, preservando todas as regras de jogo e pontuações existentes.
- [x] A tela de configuração de **Sessão** exibe **"Desenrolados"** por extenso no controle de distribuição de papéis, com rótulos de acessibilidade atualizados e mensagens de erro de validação referenciando **Desenrolado** / **Desenrolados**.
- [x] O banner de eliminação da **Rodada**, o aviso do duelo final 1×1 no **Palpite do Aluado**, o resumo da **Partida** (título de vitória, motivos de vitória, palavra da facção e distintivos de papel) e o modal **"Como jogar"** (papéis, condições de vitória, duelo final e tabela do **Placar**) exibem exclusivamente **Desenrolado** / **Desenrolados** por extenso, sem abreviações.
- [x] Componentes compactos da interface (especialmente o distintivo de papel, a linha de controle da distribuição de papéis na configuração da **Sessão**, o banner de eliminação e o resumo da **Partida**) acomodam o comprimento maior de **"Desenrolado"** / **"Desenrolados"** sem cortes, sobreposições ou esmagamento de controles adjacentes em telas estreitas.
- [x] As suítes de teste existentes (integração completa do aplicativo, motor de regras e cálculo do **Placar**) são atualizadas para o novo contrato e passam integralmente, junto com a checagem de tipos TypeScript.
- [x] Uma busca global no repositório confirma zero ocorrências residuais de `gaiato` no código-fonte ativo e nos testes (preservando intacto o histórico da v1 e a menção na lista de termos evitados do glossário).
