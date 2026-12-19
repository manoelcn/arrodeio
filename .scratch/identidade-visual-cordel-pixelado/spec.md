# Identidade Visual "Cordel Pixelado" — Alinhamento Completo das Telas

Status: ready-for-agent

## Problem Statement

Atualmente, o aplicativo **Arrodeio** mistura diferentes fases da sua evolução visual: a tela inicial e parte da configuração de **Sessão** já seguem o guia visual *"Cordel Pixelado"*, enquanto as demais telas ainda usam cabeçalhos brancos pesados, cartões planos sem sombra dura, cartões claros para o **Aluado**, falta de fundo texturizado e componentes visuais duplicados ou sem uso. Além disso, o fluxo atual pula a tela dedicada de revelação do jogador eliminado e volta abruptamente da tela de **Palpite do Aluado** após um erro, perdendo o suspense e o acabamento tátil definidos no guia de design. Por fim, alguns textos do próprio guia divergem do vocabulário oficial definido no glossário do projeto.

## Solution

Alinhar 100% das telas, modais e componentes do **Arrodeio** à identidade visual *"Cordel Pixelado"* descrita no guia de design, preservando o trabalho já avançado na tela inicial e na configuração de **Sessão**. Isso inclui estabelecer fundações visuais consistentes (fundo pontilhado de papel de cordel, sombras duras uniformes em cartões e botões táteis, animação em passos nos sprites 16×16), introduzir a tela dedicada de **Revelação do Eliminado**, aplicar cartões escuros *Noite do Sertão* nos momentos do **Aluado** com feedback inline em caso de palpite errado, diferenciar **Como jogar** entre tela cheia (a partir do Início) e modal compacto centralizado (durante a **Partida**), e sincronizar os textos do aplicativo e do guia com o glossário do domínio.

## User Stories

### Fundações Visuais e Componentes Táteis
1. Como jogador na roda, quero ver um fundo claro quente com textura pontilhada sutil de papel de cordel em todas as telas, para que o aplicativo transmita identidade nordestina calorosa em vez de uma superfície lisa genérica.
2. Como jogador, quero que todos os cartões principais e secundários tenham bordas escuras bem definidas e sombras duras consistentes, para que a interface tenha aparência coesa de xilogravura e pixel art em todas as telas.
3. Como jogador usando o celular com uma mão, quero botões táteis gordinhos com sombra inferior dura e efeito visual de afundamento ao pressionar, para sentir resposta imediata e confortável em cada toque.
4. Como jogador, quero ver os personagens em pixel art 16×16 com animação sutil em passos (`pixelBob`) nos momentos de destaque (tela inicial, revelação do **Aluado**, revelação do eliminado e **Palpite do Aluado**), para que o jogo tenha carisma e vida sem distrair a leitura.
5. Como mantenedor do projeto, quero que componentes visuais obsoletos ou não utilizados sejam removidos ou unificados nos novos blocos compartilhados de cartão, botão e badge, para evitar divergência visual entre telas futuras.

### Tela 01 — Início
6. Como jogador abrindo o aplicativo, quero que o cartão central de palco da tela inicial exiba a borda escura completa em volta do elenco animado (**Civil**, **Desenrolado** e **Aluado**), corrigindo a falta de contorno atual.
7. Como jogador, quero que o subtítulo da tela inicial descreva o jogo respeitando o vocabulário oficial do projeto (sem usar o termo proibido *"impostor"*), para manter a linguagem consistente desde o primeiro contato.
8. Como jogador, quero acessar **Nova Sessão**, **Palavras** e **Como jogar** diretamente pela tela inicial com botões táteis alinhados ao guia.

### Tela 02 — Configurar Sessão
9. Como organizador da roda, quero que as melhorias já iniciadas na configuração de **Sessão** sejam preservadas e harmonizadas com os novos componentes de sombra dura, incluindo o cartão de **Placar** acumulado quando já houver pontos na **Sessão**.
10. Como organizador da roda, quero que o cabeçalho da configuração de **Sessão** siga o padrão leve sobre fundo de cordel com botão `← Início`, título e contador de jogadores, mantendo legibilidade e consistência com o restante do aplicativo.

### Tela 03 — Entrega Secreta de Palavras
11. Como jogador recebendo o celular na mão, quero ver primeiro uma tela intermediária limpa com o sprite de mistério em destaque sobre fundo *Sol de Natal*, o nome de quem deve olhar e o botão tátil `"Ver minha palavra"`, para evitar vazamentos acidentais.
12. Como **Civil** ou **Desenrolado**, quero ver minha palavra secreta destacada em *Barro Potiguar* dentro de um cartão branco neutro com sprite de mistério (sem revelar meu papel), acompanhada de lembrete curto de que não é possível consultar depois.
13. Como **Aluado**, quero ver minha revelação em um cartão escuro *Noite do Sertão* com badge *Luar do Sertão* (`VOCÊ É O ALUADO!`), meu sprite animado e destaque em *Sol de Natal* (`Sem palavra!`), para reconhecer meu papel instantaneamente pelo contraste visual.
14. Como jogador durante a entrega secreta de palavras, quero continuar tendo acesso discreto aos botões compactos `❓ Ajuda` e `Sair` no topo, para consultar as regras ou abandonar a **Partida** caso alguém perceba um erro antes de começar a **Rodada**.

### Tela 04 — Rodada e Votação
15. Como jogador durante a **Rodada**, quero ver um cabeçalho limpo sobre fundo de cordel com o número da **Rodada** e os botões compactos `❓ Ajuda` (em *Sol de Natal*) e `Sair` (em branco com texto vermelho), para manter foco total na roda.
16. Como jogador, quero ver em destaque quem começa a dar a dica em um cartão *Sol de Natal* suave com borda e sombra dura, para iniciar a **Rodada** sem dúvida.
17. Como organizador da roda, quero ver os jogadores vivos em uma grade de duas colunas com cartões brancos de sombra dura e indicador visual claro de eliminação, abrindo um modal de confirmação no estilo cordel antes de efetivar a saída.
18. Como organizador da roda, quero ver a caixa tracejada de lembrete do segundo turno e o botão `"Empate — ninguém saiu"` estilizados conforme o guia, sem o antigo banner inline de última eliminação poluindo o topo da tela.

### Tela 05 — Revelação do Eliminado
19. Como jogador na roda, quero que toda eliminação confirmada abra uma tela dedicada de **Revelação do Eliminado** mostrando quem saiu, o sprite grande animado do seu papel (sobre fundo *Noite do Sertão* se for **Aluado** e sobre fundo de cordel nos demais), o badge `ERA CIVIL`, `ERA DESENROLADO` ou `ERA ALUADO` e uma frase curta de impacto, para dar clareza e suspense à revelação.
20. Como jogador na tela de **Revelação do Eliminado**, quero que o botão de ação principal indique claramente o próximo passo do jogo (`Continuar` para a próxima **Rodada**, `Ir para o Palpite do Aluado →` quando um **Aluado** sai, `Ir para o Duelo Final →` quando resta 1 **Desenrolado** × 1 **Aluado** sem **Civis**, ou `Ver Resultado Final →` quando a eliminação encerra a **Partida**), para que a roda acompanhe a transição sem surpresas.

### Tela 06 — Palpite do Aluado
21. Como **Aluado** fazendo meu **Palpite do Aluado**, quero ver um cartão escuro *Noite do Sertão* com meu sprite animado, título em *Sol de Natal*, campo de texto branco com borda *Sol de Natal* e botão tátil em *Luar do Sertão*, diferenciando visualmente esse momento decisivo.
22. Como **Aluado** em um palpite após eliminação (fora do duelo final 1×1), quero ver um aviso inline claro quando eu errar (*"Errou! A palavra dos Civis continua em segredo."*) junto com um botão `"Seguir para próxima rodada"`, para que o grupo absorva o resultado antes de voltar à **Rodada** e sem vazar a palavra dos **Civis**.
23. Como jogador durante o **Palpite do Aluado**, quero manter acesso discreto aos botões compactos `❓ Ajuda` e `Sair` no topo, para consultar regras ou encerrar a **Partida** em caso de interrupção.

### Tela 07 — Resumo da Partida e Placar
24. Como jogador ao fim da **Partida**, quero ver um banner arredondado com borda escura, sombra dura, cor da facção vencedora e sprite do papel vencedor em moldura translúcida, celebrando o desfecho da **Partida**.
25. Como jogador, quero ver os dois cartões de palavras reveladas (`PALAVRA CIVIS` e `PALAVRA DESENROLADOS`, exibindo `—` quando não houver **Desenrolado**) e o cartão `PLACAR DA SESSÃO` ordenado com destaque para pontos ganhos na **Partida** e rodapé tátil com `"Encerrar sessão"` e `"Nova partida"`.

### Tela 08 — Palavras e Histórico
26. Como jogador gerenciando **Pares de Palavras**, quero ver o cabeçalho em cordel com `← Início`, título `PALAVRAS` e botão compacto `↻ Hist.`, seguido das abas `Meus Pares` e `Padrão` estilizadas com sombra dura no estado ativo.
27. Como jogador consultando os **Pares Padrão**, quero ver textos alinhados ao glossário oficial (referindo-se a **Pares Padrão** em pt-BR, nunca a *"Baralho oficial"*), mantendo criação, edição e exclusão de **Meus Pares** com o novo estilo de cartões e botões.

### Tela 09 e Modal — Como Jogar e Confirmações
28. Como jogador abrindo **Como jogar** pela tela inicial, quero ver uma tela dedicada em página inteira com cabeçalho `← Início` e cartões objetivos explicando o fluxo, os três papéis e as condições de vitória.
29. Como jogador abrindo `❓ Ajuda` durante uma **Partida** em andamento, quero ver um modal compacto centralizado sobre fundo escurecido (`Voltar pra partida`), permitindo consultar papéis, empates e regras sem perder o estado da **Partida** e sem botões redundantes de fechamento.
30. Como organizador confirmando uma eliminação ou abandono de **Partida**, quero ver modais de confirmação em cartão de papel de cordel com borda grossa e sombra dura sobre fundo escurecido, mantendo unidade visual em toda a experiência.

### Alinhamento de Documentação
31. Como colaborador do projeto, quero que o guia de design em HTML também tenha os textos conflitantes corrigidos para **Pares Padrão** e subtítulo sem *"impostor"*, para que guia visual, glossário e aplicativo permaneçam 100% sincronizados.

## Implementation Decisions

- **Preservação do motor de regras puro (sem alteração de fases de domínio):** O módulo de regras da **Partida** permanece intacto e focado nas transições puras de domínio (`reveal`, `round`, `aluado_guess`, `finished`). As duas pausas de apresentação — exibição da tela dedicada **Revelação do Eliminado** após confirmar uma eliminação e exibição do feedback inline de erro no **Palpite do Aluado** (quando o erro não encerra a **Partida**) — são controladas na camada de interface/orquestração do aplicativo, respeitando integralmente as regras das três facções independentes (ADR 0002).
- **Fundações visuais compartilhadas (React Native + Expo, ADR 0001):**
  - Introduzir um componente de fundo pontilhado (`CordelBackground`) implementado com padrão vetorial SVG (pontos `#DFD1B5` espaçados em grade 20×20px sobre `#FAF3E3`, não interativo) aplicado na raiz do aplicativo para funcionar de forma idêntica em Android, iOS e Web.
  - Consolidar componentes táteis reutilizáveis com sombra dura deslocada uniforme (cartões com deslocamento padrão de 6px e compacto de 4px, botões com sombra inferior de 5px e deslocamento vertical ao pressionar, badges de papel com borda escura), removendo componentes legados hoje sem uso.
  - Estender o componente de sprite pixel art com opção de animação `pixelBob` em passos discretos, aplicada na tela inicial, na revelação do **Aluado**, na tela de **Revelação do Eliminado** e no **Palpite do Aluado**.
- **Continuidade sobre alterações locais:** Manter e concluir o refinamento já iniciado na configuração de **Sessão** (lista de jogadores, distribuição de papéis e seleção de **Pares de Palavras**), harmonizando-o com os novos componentes compartilhados e corrigindo a borda faltante no cartão central da tela inicial.
- **Cabeçalhos unificados e acessibilidade das ações de partida:** Adotar o cabeçalho leve sobre fundo de cordel com divisória sutil nas telas secundárias e durante a **Partida**, mantendo os controles compactos `❓ Ajuda` e `Sair` acessíveis em **Entrega de Palavras**, **Rodada** e **Palpite do Aluado** para preservar a possibilidade de consultar regras ou abandonar a **Partida** em qualquer momento.
- **Apresentação dupla de "Como jogar":** Separar a apresentação em tela cheia (navegação pré-partida a partir do Início) e modal compacto centralizado sobre fundo escurecido (acionado durante uma **Partida** em andamento sem alterar o estado do jogo), eliminando controles duplicados de fechamento.
- **Cartões escuros *Noite do Sertão* para o Aluado:** Utilizar superfície `#191322` com tipografia clara e destaques em `#F4A926` / `#7C5CFF` especificamente no cartão de revelação do **Aluado** (Tela 03) e no cartão do **Palpite do Aluado** (Tela 06), mantendo o tema único claro quente no restante do aplicativo.
- **CTA contextual na Revelação do Eliminado:** Ao confirmar uma eliminação, a camada de UI retém a exibição na tela **Revelação do Eliminado** até o toque no botão principal, cujo rótulo reflete o próximo estado já calculado pelo motor:
  - Próxima **Rodada** → `"Continuar"`
  - **Aluado** eliminado com direito a palpite → `"Ir para o Palpite do Aluado →"`
  - Eliminação que dispara duelo 1 **Desenrolado** × 1 **Aluado** sem **Civis** → `"Ir para o Duelo Final →"`
  - Eliminação que encerra a **Partida** → `"Ver Resultado Final →"`
- **Feedback inline de erro no Palpite do Aluado:** Quando o **Palpite do Aluado** falha fora do duelo final e o motor retorna o estado para a próxima **Rodada**, a tela do palpite permanece visível exibindo o alerta de erro (*"Errou! A palavra dos Civis continua em segredo."*) e o botão `"Seguir para próxima rodada"`, que libera a transição para a **Rodada** seguinte.
- **Aderência estrita ao glossário:** Garantir uso exclusivo dos termos canônicos (`Civil`, `Desenrolado`, `Aluado`, `Sessão`, `Partida`, `Rodada`, `Palpite do Aluado`, `Placar`, `Par de Palavras`, `Pares Padrão`, `Meus Pares`) tanto na interface do aplicativo quanto nos dois trechos divergentes do guia de design em HTML.

## Testing Decisions

- **O que define um bom teste aqui:** Validar exclusivamente comportamento observável pela pessoa usuária (textos, botões, transições de tela, modais, validações e preservação de estado), sem acoplar testes a detalhes internos de estilo, implementação de animação ou estado privado de componentes.
- **Fronteira única de teste (seam):** Reutilizar exclusivamente a fronteira de mais alto nível já existente — o componente raiz do aplicativo com injeção de `KeyValueStore` em memória, `RandomSource` determinístico e lista controlada de **Pares de Palavras** — sem criar nenhuma seam nova.
- **Módulos e fluxos cobertos:**
  - Suíte de integração de UI end-to-end cobrindo: tela inicial (incluindo novo subtítulo alinhado ao glossário), configuração de **Sessão**, entrega secreta de palavras (cartão neutro vs **Aluado** + acesso a `❓ Ajuda` e `Sair`), **Rodada** e confirmação de eliminação, nova tela **Revelação do Eliminado** com todos os CTAs contextuais (`Continuar`, `Ir para o Palpite do Aluado →`, `Ir para o Duelo Final →`, `Ver Resultado Final →`), feedback inline de erro no **Palpite do Aluado** seguido de `"Seguir para próxima rodada"`, **Como jogar** em tela cheia a partir do Início e em modal compacto durante a **Partida** preservando o estado, **Resumo & Placar**, e gerenciamento de **Palavras** (**Pares Padrão** e **Meus Pares**).
  - Suítes unitárias existentes do motor de regras, placar, repositório de palavras e armazenamento local mantidas íntegras e verdes como rede de segurança, além de checagem estática de tipos (`typecheck`).
- **Prior art no repositório:** A suíte de integração de UI já existente na raiz do projeto com React Native Testing Library estabelece o padrão de helpers determinísticos e asserções por comportamento visível.

## Out of Scope

- Configuração de splash screen, ícones nativos do aplicativo ou manifestos de loja.
- Modo escuro global ou alternância manual de temas (o tema segue único, claro e quente; apenas os cartões específicos do **Aluado** usam contraste *Noite do Sertão* como parte do tema único).
- Alteração nas regras de jogo, tabela de distribuição de papéis, pontuação do **Placar** ou lógica de sorteio do motor.
- Categorias de palavras, avatares desbloqueáveis para jogadores ou publicação da versão Web.

## Further Notes

- Esta especificação consolida o alinhamento visual com o guia *"Cordel Pixelado"* e respeita o `GLOSSARY.md` e as ADRs `0001-react-native-expo-stack` e `0002-three-separate-factions`.
- Nenhuma nova ADR nem alteração no `GLOSSARY.md` foi necessária, pois todas as decisões reutilizam o vocabulário e a arquitetura já documentados.
