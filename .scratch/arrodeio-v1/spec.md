# Arrodeio v1 — Especificação

Status: ready-for-agent

## Problem Statement

Grupos de amigos e familiares que querem jogar presencialmente um jogo social de dedução e palavras inspirado em Undercover enfrentam aplicativos cheios de anúncios, compras embutidas, exigência de cadastro/login, dependência de internet ou listas de palavras pouco adaptadas ao português do Brasil e difíceis de personalizar. Além disso, o criador do projeto busca construir um aplicativo mobile de código aberto (licença MIT) de forma limpa e didática para aprender desenvolvimento mobile na prática.

## Solution

O **Arrodeio** (v1) é um aplicativo mobile open source para Android e iOS, 100% offline, sem login, compras ou coleta de dados, feito para ser jogado presencialmente com um único aparelho passando de mão em mão. Ele organiza **Sessões** de múltiplas **Partidas** entre 3 e 16 jogadores com três facções independentes (**Civis**, **Gaiatos** e **Aluados**), traz 80 a 100 **Pares Padrão** em português do Brasil, permite cadastrar **Meus Pares** ilimitados salvos no aparelho, conduz a entrega secreta de palavras, o início das **Rodadas**, o registro de eliminações/empates, o **Palpite do Aluado**, o **Placar** acumulado da **Sessão** e uma tela de **"Como jogar"**.

## User Stories

### Configuração de Sessão e Jogadores
1. Como organizador da roda, quero iniciar uma nova **Sessão** cadastrando entre 3 e 16 jogadores com seus nomes, para que o aplicativo gerencie a **Partida** e o **Placar** de todo o grupo.
2. Como organizador da roda, quero que o aplicativo impeça nomes vazios ou duplicados na mesma **Sessão**, para que ninguém se confunda ao passar o celular de mão em mão.
3. Como organizador da roda, quero que a lista de nomes da última **Sessão** venha preenchida automaticamente ao abrir o app, para que eu não precise redigitar todos os nomes quando jogar novamente com o mesmo grupo.
4. Como organizador da roda, quero ver uma sugestão automática e equilibrada de quantos **Civis**, **Gaiatos** e **Aluados** entrarão na **Partida** conforme o número de jogadores, para que eu possa começar rápido sem precisar calcular proporções.
5. Como organizador da roda, quero ajustar manualmente a quantidade de **Gaiatos** e **Aluados** usando controles simples de aumentar e diminuir, para que o grupo personalize o nível de dificuldade da **Partida** (inclusive jogando apenas com **Gaiatos** ou apenas com **Aluados**).
6. Como organizador da roda, quero que o aplicativo bloqueie configurações desequilibradas (exigindo sempre ao menos 1 **Gaiato** ou 1 **Aluado**, mínimo de 2 **Civis** e mais **Civis** do que a soma de **Gaiatos** e **Aluados**), para que nenhuma **Partida** comece já vencida ou quebrada.
7. Como organizador da roda, quero poder adicionar ou remover jogadores entre uma **Partida** e outra da mesma **Sessão** sem perder o **Placar** de quem continua jogando, para que amigos possam entrar ou sair da roda no meio da noite.
8. Como organizador da roda, quero escolher se a **Sessão** usará todos os **Pares de Palavras** disponíveis (**Pares Padrão** + **Meus Pares**) ou apenas **Meus Pares**, para que o grupo possa jogar com baralhos personalizados quando quiser.
9. Como organizador da roda, quero que a opção de jogar apenas com **Meus Pares** fique indisponível com um aviso claro quando eu ainda não tiver cadastrado nenhum par, para que a **Partida** não falhe ao sortear palavras.

### Entrega Secreta de Palavras
10. Como jogador, quero que o aplicativo sorteie aleatoriamente os papéis (**Civil**, **Gaiato**, **Aluado**) e qual palavra do **Par de Palavras** vai para os **Civis** e qual vai para os **Gaiatos**, para que o mesmo par possa gerar **Partidas** diferentes e imprevisíveis.
11. Como jogador em uma **Partida** sem **Gaiatos** (apenas **Civis** e **Aluados**), quero que o aplicativo sorteie normalmente uma das palavras de um **Par de Palavras** para os **Civis** e marque o par como usado, para que o fluxo funcione igual mesmo sem **Gaiato**.
12. Como jogador, quero ver primeiro uma tela intermediária dizendo *"Passe o celular para [Nome]"* antes de revelar qualquer informação, para que o jogador anterior não veja minha palavra por acidente.
13. Como **Civil** ou **Gaiato**, quero tocar em um botão para revelar apenas minha palavra (sem saber se sou **Civil** ou **Gaiato**) e depois tocar em *"Esconder e passar"*, para que meu papel permaneça em segredo para mim e para os outros.
14. Como **Aluado**, quero ver claramente o aviso de que sou o **Aluado** e que não recebi palavra ao revelar minha carta, para que eu saiba imediatamente qual é o meu objetivo na **Partida**.
15. Como jogador, quero que não exista botão de reconsulta de palavras durante a **Partida**, para que ninguém possa pegar o celular na mesa e espiar o papel de outra pessoa.

### Condução das Rodadas, Votação e Empate
16. Como jogador, quero que o aplicativo sorteie e destaque quem começa a dar a dica em cada **Rodada** (seguindo no sentido horário na roda física), para que o grupo não precise decidir manualmente quem fala primeiro.
17. Como **Aluado**, quero que o aplicativo garanta que eu nunca seja sorteado para começar a 1ª **Rodada**, para que eu não precise dar uma dica completamente no escuro antes de ouvir ninguém.
18. Como **Aluado**, quero poder ser sorteado normalmente para começar da 2ª **Rodada** em diante, para que os outros jogadores não descubram meu papel apenas notando que eu nunca começo.
19. Como organizador da roda, quero que a tela de votação mostre a lista de jogadores vivos para eu tocar em quem o grupo decidiu eliminar abertamente na roda, para manter o ritmo rápido sem precisar passar o celular para cada voto.
20. Como organizador da roda, quero uma confirmação antes de efetivar a eliminação de um jogador, para que um toque acidental não revele o papel de alguém por engano.
21. Como jogador, quero que o papel real do jogador eliminado seja revelado imediatamente após a confirmação da eliminação, para que o grupo saiba se tirou um **Civil**, um **Gaiato** ou um **Aluado**.
22. Como organizador da roda, quero um botão *"Empate — ninguém saiu"* na tela de eliminação (com um lembrete curto da regra do segundo turno rápido entre os empatados), para que possamos avançar diretamente para a próxima **Rodada** quando o empate persistir.
23. Como organizador da roda, quero poder encerrar ou abandonar uma **Partida** em andamento (com confirmação) sem alterar o **Placar** da **Sessão**, para lidar com interrupções imprevistas.

### Palpite do Aluado e Condições de Vitória
24. Como **Aluado** recém-eliminado, quero receber uma tela para digitar meu **Palpite do Aluado** tentando adivinhar a palavra dos **Civis**, para que eu tenha a chance de virar e vencer a **Partida** imediatamente.
25. Como **Aluado**, quero que o aplicativo confira meu palpite automaticamente ignorando maiúsculas, acentos, pontuação e espaços extras (sem tolerar erro de letra), para que a validação seja justa e nunca aceite a palavra do **Gaiato** por semelhança de escrita.
26. Como **Civil** ou **Gaiato**, quero que a palavra dos **Civis** permaneça escondida se o **Aluado** errar o **Palpite do Aluado** e o jogo continuar, para que nenhuma informação vaze para os jogadores ainda vivos.
27. Como **Civil**, quero que a **Partida** termine com vitória dos **Civis** assim que todos os **Gaiatos** e **Aluados** forem eliminados (e o último **Aluado**, se foi o último a sair, errar seu palpite), para que o jogo encerre no momento exato.
28. Como **Gaiato**, quero que a **Partida** termine com vitória dos **Gaiatos** quando não restar nenhum **Aluado** vivo e restar no máximo 1 **Civil** vivo, para que a minha facção vença de forma independente.
29. Como **Aluado**, quero que a **Partida** termine com vitória dos **Aluados** quando eu acertar o **Palpite do Aluado** ou quando não restar nenhum **Gaiato** vivo e restar no máximo 1 **Civil** vivo, para que minha facção tenha seus próprios caminhos de vitória sem dividir com **Gaiatos**.
30. Como jogador em um cenário-limite onde restam 1 **Civil**, 1 **Gaiato** e 1 **Aluado**, quero que a **Partida** continue normalmente, pois ainda há 3 pessoas votando e nenhuma facção cumpriu sua condição de vitória.
31. Como **Aluado** em um duelo final de 1 **Gaiato** contra 1 **Aluado** (sem nenhum **Civil** vivo), quero receber automaticamente um **Palpite do Aluado** final pela palavra dos **Civis** (se acertar, **Aluados** vencem; se errar, **Gaiatos** vencem), para que a **Partida** tenha um desfecho emocionante sem travar em empate 1×1.

### Fim de Partida e Placar da Sessão
32. Como jogador, quero ver ao final da **Partida** um resumo completo com a facção vencedora e o motivo da vitória, a palavra dos **Civis**, a palavra dos **Gaiatos** (quando houver **Gaiato**), o papel real de cada jogador e os pontos ganhos naquela **Partida**, para celebrar e comentar o resultado com o grupo.
33. Como jogador, quero que o **Placar** da **Sessão** atribua +2 pontos para todos os **Civis** na vitória dos **Civis**, +10 pontos para todos os **Gaiatos** na vitória dos **Gaiatos**, +6 pontos para todos os **Aluados** na vitória dos **Aluados** por sobrevivência e +6 pontos apenas para o **Aluado** que acertou quando a vitória vier pelo **Palpite do Aluado**, para recompensar cada papel conforme sua dificuldade.
34. Como jogador, quero ver o **Placar** acumulado e ordenado da **Sessão** ao fim de cada **Partida**, com opções de iniciar uma **"Nova partida"** (mantendo a **Sessão**) ou **"Encerrar sessão"** (zerando o **Placar** para a próxima vez), para acompanhar quem está na frente durante a noite.

### Gerenciamento de Pares de Palavras e Histórico
35. Como jogador, quero que o aplicativo já venha com 80 a 100 **Pares Padrão** bem curados em português do Brasil (palavras simples, claras e preferencialmente no singular), para poder jogar imediatamente após instalar sem precisar cadastrar nada.
36. Como jogador, quero que os **Pares Padrão** sejam exibidos em modo somente leitura para consulta e separados visualmente de **Meus Pares**, para saber o que já vem no app sem apagar o baralho original por acidente.
37. Como jogador, quero criar, editar e excluir quantos pares quiser em **Meus Pares**, com validação contra palavras vazias, duas palavras iguais no mesmo par ou pares duplicados, para adaptar o jogo às piadas internas e temas do meu grupo.
38. Como jogador, quero que **Meus Pares** fiquem salvos permanentemente no aparelho mesmo após fechar o aplicativo, para não perder minha coleção personalizada.
39. Como jogador, quero que o aplicativo lembre quais **Pares de Palavras** já foram jogados (inclusive entre **Sessões**) e evite repeti-los até esgotar todos os pares disponíveis do filtro ativo — reiniciando o histórico automaticamente ao esgotar ou manualmente por um botão *"Reiniciar histórico"*, para que as **Partidas** continuem sempre variadas.

### Aprendizado, Apoio e Experiência Offline
40. Como jogador novato, quero acessar uma tela curta e clara de **"Como jogar"** tanto a partir da tela inicial quanto durante uma **Partida** em andamento (sem perder o estado do jogo), para consultar papéis, empates e condições de vitória sempre que surgir uma dúvida na roda.
41. Como jogador em uma roda de amigos, quero um aplicativo de tema único claro em tons quentes com fonte grande e alto contraste, funcionando 100% offline sem anúncios, login ou coleta de dados, para ler com facilidade em qualquer ambiente e manter a privacidade total do grupo.

## Implementation Decisions

- **Stack e alvo de plataformas (ADR 0001):** React Native com Expo e TypeScript, mirando Android e iOS na v1 (testável via Expo Go no Linux) e mantendo o código compatível com Web para uma v1.1 futura.
- **Idioma e vocabulário:** Interface, textos visíveis e **Pares Padrão** em português do Brasil. Identificadores técnicos do código em inglês, preservando obrigatoriamente os termos de papel `civil`, `gaiato` e `aluado` (nunca `undercover`, `mrWhite` ou `infiltrator`, em conformidade com o glossário e ADR 0002).
- **Arquitetura em camadas desacopladas:**
  - **Módulo de Regras do Jogo (Game Engine puro em TypeScript, sem dependências de React/Expo):** concentra toda a máquina de estados de **Sessão**, **Partida** e **Rodada**, sugestão e validação de distribuição de papéis, sorteio de palavras e de quem começa a **Rodada**, normalização e conferência do **Palpite do Aluado**, avaliação das três facções independentes (ADR 0002), resolução do duelo final 1 **Gaiato** × 1 **Aluado** e cálculo do **Placar**.
  - **Módulo de Palavras e Persistência Local:** combina os **Pares Padrão** estáticos (80–100 pares curados em pt-BR, somente leitura) com **Meus Pares**, histórico de pares usados e nomes da última **Sessão**, usando uma interface fina `KeyValueStore` respaldada por `AsyncStorage` em produção.
  - **Módulo de Interface e Navegação:** telas mobile em tema único claro (paleta quente inspirada em *Arrodeio*, alto contraste, tipografia legível à distância), cobrindo Início, Configuração de Sessão, Entrega de Palavras (passa-celular), Rodada/Eliminação, Palpite do Aluado, Resumo da Partida + Placar, Gerenciamento de Palavras (**Pares Padrão** e **Meus Pares**) e Modal/Tela de **"Como jogar"** acessível sem perder o estado da **Partida**.
- **Tabela de distribuição sugerida de papéis:**
  - 3–4 jogadores: 1 **Gaiato**, 0 **Aluado**
  - 5–6 jogadores: 1 **Gaiato**, 1 **Aluado**
  - 7–8 jogadores: 2 **Gaiatos**, 1 **Aluado**
  - 9–11 jogadores: 2 **Gaiatos**, 2 **Aluados**
  - 12–14 jogadores: 3 **Gaiatos**, 2 **Aluados**
  - 15–16 jogadores: 3 **Gaiatos**, 3 **Aluados**
  - Regras de ajuste manual: `gaiatos + aluados >= 1`, `civis >= 2`, `civis > gaiatos + aluados`.
- **Regras de vitória das três facções (ADR 0002):**
  - **Civis vencem:** 0 **Gaiatos** vivos e 0 **Aluados** vivos (após eventual **Palpite do Aluado** do último **Aluado** eliminado falhar).
  - **Gaiatos vencem:** 0 **Aluados** vivos e `civisVivos <= 1`, ou quando o **Aluado** erra no duelo final 1×1 sem **Civis**.
  - **Aluados vencem:** qualquer **Aluado** acerta o **Palpite do Aluado** (vitória imediata), ou 0 **Gaiatos** vivos e `civisVivos <= 1`.
  - **Duelo 1 Gaiato × 1 Aluado (0 Civis vivos):** aciona automaticamente um **Palpite do Aluado** final pela palavra dos **Civis**; acerto dá vitória aos **Aluados**, erro dá vitória aos **Gaiatos**. Se houver 3+ vivos sem **Civis** (ex.: 2 **Gaiatos** e 1 **Aluado**), a votação continua normalmente.
- **Regras de pontuação do Placar:**
  - Vitória dos **Civis**: +2 para todos os **Civis** da **Partida** (vivos ou eliminados).
  - Vitória dos **Gaiatos**: +10 para todos os **Gaiatos** da **Partida** (vivos ou eliminados).
  - Vitória dos **Aluados** por sobrevivência: +6 para todos os **Aluados** da **Partida** (vivos ou eliminados).
  - Vitória por **Palpite do Aluado**: +6 exclusivamente para o **Aluado** que acertou o palpite.
  - O **Placar** persiste apenas durante a **Sessão** ativa; editar jogadores entre **Partidas** preserva os pontos de quem permanece e inicia novos jogadores com 0 pontos.
- **Normalização do Palpite do Aluado:** converte para minúsculas, remove diacríticos/acentos (NFD), remove pontuação e colapsa espaços extras nas pontas e no meio; exige correspondência exata após normalização (sem distância de edição/fuzzy matching para evitar falsos positivos entre pares curtos como *Pato* e *Gato*).
- **Fluxo de empate:** a tela de eliminação da **Rodada** oferece a lista de jogadores vivos (com diálogo de confirmação antes de revelar o papel) e o botão *"Empate — ninguém saiu"* acompanhado de um lembrete da regra de segundo turno na roda; acioná-lo encerra a **Rodada** sem eliminações e sorteia quem começa a próxima.
- **Política de não repetição de palavras:** cada **Par de Palavras** tem identificador estável; ao sortear um par para a **Partida**, ele é registrado no histórico persistido. Se todos os pares do filtro escolhido (**Todos** ou **Só Meus Pares**) já tiverem sido usados, o histórico daquele conjunto é reiniciado automaticamente antes do sorteio. Também há ação manual para reiniciar o histórico.

## Testing Decisions

- **O que define um bom teste neste projeto:** testar apenas comportamento observável externo pelas interfaces públicas (entradas, transições de estado, resultados visíveis e textos/botões na tela), sem acoplar testes a detalhes internos de implementação ou estado privado de componentes.
- **Fronteiras de teste (seams):** apenas 2 pontos substituíveis em todo o projeto:
  1. **`KeyValueStore` (armazenamento):** `AsyncStorage` em produção ↔ implementação em memória nos testes, permitindo testar toda a persistência de **Meus Pares**, histórico de pares e última lista de jogadores sem depender de ambiente nativo.
  2. **`RandomSource` (aleatoriedade):** `Math.random` em produção ↔ gerador determinístico injetado nos testes, garantindo testes 100% repetíveis de sorteio de papéis, escolha do lado do **Par de Palavras** e sorteio de quem começa cada **Rodada**.
- **Módulos a testar:**
  - **Motor de Regras e Sessão:** testes unitários e de cenários completos cobrindo distribuição sugerida e limites manuais, sorteio de quem começa (garantindo que **Aluado** nunca começa a 1ª **Rodada** e pode começar a partir da 2ª), fluxo de empate, normalização e validação do **Palpite do Aluado**, todas as condições de vitória das três facções, cenário 1 **Civil** + 1 **Gaiato** + 1 **Aluado**, duelo final 1 **Gaiato** × 1 **Aluado**, cálculo de **Placar** (incluindo múltiplos **Aluados** e edição de jogadores entre **Partidas**).
  - **Repositório de Palavras e Persistência:** CRUD de **Meus Pares** com validações, filtro todos vs. apenas **Meus Pares**, não repetição entre **Sessões**, reinício automático ao esgotar e reinício manual do histórico, preservação dos nomes da última **Sessão**.
  - **Fluxos principais de UI (React Native Testing Library):** iniciar **Sessão**, revelar/esconder palavras passando o celular, registrar eliminação com confirmação, acionar empate, digitar **Palpite do Aluado**, conferir o resumo final + **Placar**, abrir **"Como jogar"** durante a **Partida** sem perder estado e cadastrar/editar/excluir um par em **Meus Pares**.
- **Prior art no repositório:** o repositório ainda é greenfield (sem código nem testes prévios); este conjunto de testes estabelecerá o padrão inicial do projeto.

## Out of Scope

- Versão Web publicada/testada (planejada para v1.1, aproveitando a compatibilidade do Expo).
- Categorias ou pacotes temáticos de palavras (v1 usa apenas a divisão entre **Pares Padrão** e **Meus Pares**).
- Exportação/importação ou compartilhamento de listas de **Meus Pares**.
- Edição ou ocultação de **Pares Padrão**.
- Votação secreta passando o celular de mão em mão.
- Cronômetro obrigatório por dica.
- Reconsulta da própria palavra durante a **Partida**.
- Modo escuro ou alternância de temas.
- Login, contas de usuário, multiplayer online, compras no app, anúncios ou qualquer telemetria/coleta de dados.
- Publicação automatizada nas lojas (Play Store / App Store) nesta primeira especificação.

## Further Notes

- **Licença e privacidade:** código aberto sob licença MIT (já presente no repositório), 100% offline e zero coleta de dados.
- **Perfil didático:** a estrutura do projeto e o código devem priorizar clareza, nomes explícitos e separação limpa entre regras de negócio e interface, facilitando o aprendizado em desenvolvimento mobile.
- **Versionamento:** seguir GitHub Flow (nunca commitar na `main`, branches curtas `tipo/descricao-em-portugues` sem acentos, Conventional Commits com tipo em inglês e descrição em português, Pull Request com squash merge, apagar branch após merge, tags SemVer).
- **Documentação de referência no repositório:** `GLOSSARY.md`, `docs/adr/0001-react-native-expo-stack.md` e `docs/adr/0002-three-separate-factions.md`.
