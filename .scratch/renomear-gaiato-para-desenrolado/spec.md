# Renomear papel Gaiato para Desenrolado — Especificação

Status: ready-for-agent

## Problem Statement

No Arrodeio, o papel equivalente ao Undercover — o jogador que recebe uma palavra parecida com a dos **Civis** sem saber que está em outra facção — é atualmente chamado de **Gaiato** em toda a interface, documentação e código. O criador do projeto identificou que o termo **Desenrolado** (plural **Desenrolados**) comunica melhor a essência desse papel na roda, já que o jogador precisa se virar na conversa ao perceber que sua palavra difere das dicas dos demais.

## Solution

Substituir de ponta a ponta a nomenclatura **Gaiato** / **Gaiatos** por **Desenrolado** / **Desenrolados** em todo o aplicativo e no domínio do código, mantendo intactas todas as regras de negócio, a distribuição de papéis, as condições de vitória, a pontuação e os dados salvos localmente. Na interface, o termo será sempre exibido por extenso (**Desenrolado** / **Desenrolados**), sem abreviações, com ajustes de layout onde o comprimento maior da palavra puder comprimir elementos compactos.

## User Stories

### Configuração da Sessão e Distribuição de Papéis
1. Como organizador da roda, quero ver o rótulo **"Desenrolados"** no controle de distribuição de papéis ao configurar uma **Sessão**, para entender rapidamente quantos jogadores receberão a palavra parecida na **Partida**.
2. Como usuário de leitor de tela, quero que os controles de quantidade e botões de aumentar/diminuir anunciem **"Desenrolados"** nos rótulos de acessibilidade, para configurar a **Partida** sem referências ao termo antigo.
3. Como organizador da roda, quero que todas as mensagens de erro de validação da distribuição de papéis (contagem negativa, ausência de oponentes e exigência de mais **Civis** do que a soma de oponentes) mencionem **Desenrolado** / **Desenrolados**, para corrigir configurações inválidas usando o vocabulário atual do jogo.
4. Como organizador da roda, quero que o rótulo **"Desenrolados"** caiba de forma limpa ao lado dos controles numéricos mesmo em telas estreitas, sem cortes, sobreposições ou abreviações, para manter a leitura confortável.

### Condução da Partida, Eliminação e Duelo Final
5. Como jogador, quero que o aviso de eliminação durante a **Rodada** revele o papel **"Desenrolado"** quando um jogador dessa facção for eliminado, para que a roda identifique corretamente qual facção perdeu um membro.
6. Como **Aluado** no duelo final sem **Civis** contra 1 **Desenrolado**, quero que a tela do **Palpite do Aluado** explique claramente que restam apenas **1 Desenrolado e 1 Aluado** e que errar o palpite dá a vitória aos **Desenrolados**, para entender o risco exato do lance final.

### Resumo da Partida e Placar
7. Como jogador, quero ver o título **"Vitória dos Desenrolados!"** no resumo da **Partida** quando a facção dos **Desenrolados** vencer, para celebrar o resultado com o nome correto da facção.
8. Como jogador, quero ver os motivos de vitória dos **Civis** indicando que todos os **Desenrolados** (ou todos os **Desenrolados e Aluados**) foram eliminados, para compreender exatamente por que a **Partida** terminou.
9. Como jogador, quero ver a palavra sorteada para a facção identificada como **"Palavra dos Desenrolados"** no resumo da **Partida**, para comparar facilmente a palavra dos **Civis** com a dos **Desenrolados** ao fim do jogo.
10. Como jogador, quero ver o distintivo visual (badge) do papel exibindo **"Desenrolado"** por extenso, sem quebra feia ou corte de texto, sempre que o papel de alguém for exibido.

### Regras e Guia "Como Jogar"
11. Como novo jogador, quero que a seção de papéis e facções do modal **"Como jogar"** apresente o distintivo **"Desenrolado"** e descreva a independência entre **Desenrolados** e **Aluados** usando exclusivamente o novo termo, para aprender o jogo sem terminologia obsoleta.
12. Como novo jogador, quero que as regras de condições de vitória, duelo final 1×1 e tabela de pontuação do **Placar** no modal **"Como jogar"** utilizem apenas **Desenrolado** / **Desenrolados**, para não encontrar contradições entre o guia e a partida.

### Manutenibilidade e Alinhamento de Domínio
13. Como pessoa desenvolvedora do projeto, quero que todos os tipos, constantes, propriedades de estado, motivos de vitória, tokens de tema e testes usem `desenrolado` / `desenrolados` em vez de `gaiato` / `gaiatos`, para manter o código 100% alinhado à linguagem ubíqua do glossário.
14. Como pessoa desenvolvedora do projeto, quero que nenhuma referência residual a `gaiato` permaneça no código-fonte ativo ou nos testes, para evitar confusão futura entre termos antigos e atuais.

## Implementation Decisions

- **Renomeação ponta a ponta no domínio e na UI**: Todos os identificadores de domínio que representavam o antigo papel passam a usar `desenrolado` (singular) e `desenrolados` (plural), mantendo a convenção do projeto de identificadores técnicos em inglês combinados com os termos de papel em português (`civil`, `desenrolado`, `aluado`). Isso abrange os tipos de papel e facção, os motivos de vitória, a contagem/distribuição de papéis, o campo da palavra da facção no estado da partida, a constante de pontuação de vitória, o mapa de textos e rótulos da UI e os tokens de cor do distintivo de papel no tema.
- **Preservação integral das regras**: Nenhuma regra de negócio muda — sugestões de distribuição, validações, sorteio de palavras, condições de vitória das três facções separadas, duelo final 1×1 e pontuação (+10 pontos em vitória dos **Desenrolados**) permanecem idênticos.
- **Concordância gramatical em português**: Como **Desenrolado** e **Gaiato** compartilham o mesmo gênero gramatical (masculino), artigos, contrações e quantificadores (`o`, `os`, `dos`, `um`, `nenhum`, `1`) mantêm correspondência direta 1 para 1 em todos os textos da UI.
- **Texto sempre por extenso e cuidado de layout**: A interface sempre exibirá **Desenrolado** / **Desenrolados** por extenso, sem abreviações. Como o termo é significativamente mais longo (11–12 caracteres contra 6–7), componentes compactos — especialmente o distintivo de papel, a linha de distribuição de papéis na configuração da sessão, o banner de eliminação e o resumo da partida — devem garantir espaço e flexibilidade (`flexShrink`, espaçamento ou quebra controlada) para evitar cortes ou colisão com controles adjacentes.
- **Sem migração de persistência**: Os dados persistidos localmente no aparelho armazenam apenas nomes de jogadores da última sessão, pares de palavras customizados e IDs de pares já usados; nenhum papel ou estado de partida é salvo em armazenamento local. Portanto, nenhuma migração de dados é necessária.
- **Documentação de domínio já atualizada**: O glossário do repositório (com `Gaiato` movido para a lista de termos a evitar) e o ADR das três facções separadas já foram atualizados durante o alinhamento. Não será criado um novo ADR para a renomeação por se tratar de uma mudança facilmente reversível e sem trade-off arquitetural.

## Testing Decisions

- **O que define um bom teste aqui**: Os testes devem verificar comportamento externo observável — textos exibidos para o jogador, rótulos de acessibilidade, fluxos completos de partida e contratos públicos do motor de regras e do placar — sem acoplar-se a detalhes internos de implementação de componentes.
- **Costura principal — Integração do aplicativo completo**: Atualizar e executar a suíte de integração que renderiza o aplicativo inteiro com armazenamento em memória e fonte de aleatoriedade determinística, cobrindo configuração de papéis, rótulos de acessibilidade, erros de validação, eliminação em rodada, duelo final 1×1, resumo da partida, pontuação e modal "Como jogar" com **Desenrolado** / **Desenrolados**.
- **Costura de domínio puro — Motor de regras e placar**: Atualizar e executar as suítes unitárias do motor de partida e do cálculo de placar para validar os contratos públicos renomeados (`desenrolado`, `desenrolados`, motivos de vitória, palavra da facção, vitória direta e vitória por erro no duelo final).
- **Verificação estática**: Executar a checagem de tipos TypeScript para assegurar integridade total após a renomeação de tipos e props, e realizar busca global no repositório confirmando zero ocorrências residuais de `gaiato` fora do histórico da v1 e da lista de termos evitados no glossário.
- **Arte prévia no repositório**: As suítes existentes de integração do app, motor de jogo e placar já seguem exatamente essas costuras e servem de referência direta; nenhuma costura nova é necessária.

## Out of Scope

- Alterações nas regras do jogo, distribuição sugerida de papéis, condições de vitória ou pontuação do **Placar**.
- Criação de um novo ADR para documentar a troca de nomenclatura.
- Alteração dos arquivos históricos da especificação e issues da v1.
- Migração de dados persistidos localmente (inexistente para papéis).
- Introdução de abreviações para **Desenrolado** / **Desenrolados** na interface.
- Alteração de cores do tema associadas ao papel (apenas renomeação dos tokens de cor correspondentes).

## Further Notes

- O glossário do projeto e o ADR sobre as três facções separadas já refletem **Desenrolado** / **Desenrolados** desde a etapa de alinhamento.
- Atenção especial durante a implementação à linha de controle da distribuição de papéis na tela de configuração da sessão: o rótulo **"Desenrolados"** divide a linha horizontal com o stepper de três elementos (`−`, valor, `+`), então vale garantir que o bloco de texto à esquerda não esprema o stepper nem seja cortado em larguras de tela menores.
