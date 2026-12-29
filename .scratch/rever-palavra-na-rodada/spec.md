# Rever Palavra ou Papel Durante a Rodada

Status: ready-for-agent

## Problem Statement

Em grupos grandes jogando **Arrodeio**, a fase inicial de entrega secreta de palavras pode demorar enquanto o celular passa de mão em mão por toda a roda. Quando a **Rodada** finalmente começa, quem olhou a tela primeiro pode ter esquecido qual era a sua palavra secreta (ou mesmo querer confirmar rapidamente o próprio papel de **Aluado**). Hoje, após terminar a entrega inicial, não existe nenhuma forma de consultar novamente a palavra ou o papel durante a **Partida**, e a própria tela inicial afirma que não é possível consultar depois — obrigando a pessoa a jogar no escuro ou a reiniciar a **Partida**.

## Solution

Permitir que qualquer jogador vivo consulte novamente a sua palavra secreta ou o seu papel de **Aluado** durante as **Rodadas**, de forma livre e privada. Na tela da **Rodada**, logo abaixo do cartão de quem começa a dica, passa a existir um botão dedicado `"Rever minha palavra"`. Ao tocá-lo, o aplicativo abre um fluxo em tela dedicada com três passos simples: escolher seu nome entre os jogadores vivos, confirmar privacidade antes de exibir o conteúdo e visualizar o mesmo cartão da revelação inicial — escondendo tudo e voltando direto para a **Rodada** ao concluir. O aviso da entrega inicial também é atualizado para refletir que a consulta posterior é possível.

## User Stories

### Descoberta e Mensagem na Entrega Inicial
1. Como **Civil** ou **Desenrolado** vendo minha palavra na entrega inicial, quero ler um lembrete informando que, se eu esquecer, posso consultar de novo durante a **Rodada**, para que eu saiba que o recurso existe e não veja uma instrução contraditória.
2. Como jogador durante a entrega inicial de palavras, quero que o fluxo inicial continue linear e sem o botão de reconsulta, para que a passagem inicial do celular pela roda não seja interrompida nem confundida.

### Acesso Durante a Rodada
3. Como jogador vivo em um grupo grande durante uma **Rodada**, quero encontrar o botão `"Rever minha palavra"` logo abaixo do cartão `"COMEÇA A DICA"` (acima da grade de eliminação), para acessar a consulta imediatamente sem precisar rolar toda a lista de jogadores.
4. Como organizador da roda na tela da **Rodada**, quero que o botão `"Rever minha palavra"` fique visualmente separado da grade `"Quem a galera decidiu eliminar?"`, para evitar que alguém elimine um jogador por engano quando só queria consultar a própria palavra.
5. Como jogador durante a **Rodada**, quero que a barra superior continue limpa exibindo apenas o selo da **Rodada**, `❓ Ajuda` e `Sair`, para manter boa legibilidade em telas estreitas.

### Seleção do Jogador na Tela Dedicada
6. Como jogador que tocou em `"Rever minha palavra"`, quero entrar em uma tela dedicada (em vez de um modal com a **Rodada** visível atrás), para ter mais privacidade e espaço confortável mesmo em grupos grandes.
7. Como jogador escolhendo meu nome para rever a palavra, quero ver apenas os **jogadores vivos** na **Partida**, para que a lista fique enxuta e não inclua jogadores já eliminados cujo papel já foi revelado.
8. Como jogador que abriu a tela de seleção por engano ou desistiu de consultar, quero um botão `"Voltar para a rodada"`, para retornar imediatamente à tela da **Rodada** sem alterar nada na **Partida**.

### Confirmação de Privacidade
9. Como jogador que selecionou seu nome na lista, quero passar primeiro por uma tela de privacidade (`"Só [Nome] pode olhar a tela agora..."`) com o botão `"Ver minha palavra"`, para evitar que outra pessoa na roda veja minha palavra ou papel acidentalmente.
10. Como jogador que tocou no nome de outra pessoa por engano na lista de seleção, quero um botão `"Voltar"` na tela de privacidade, para retornar à lista de jogadores vivos sem revelar o segredo daquela pessoa.

### Visualização do Segredo (Palavra ou Papel)
11. Como **Civil** consultando minha palavra novamente, quero ver o mesmo cartão neutro da entrega inicial exibindo apenas minha palavra secreta (sem revelar que sou **Civil**), para relembrar a palavra mantendo o mistério sobre meu papel.
12. Como **Desenrolado** consultando minha palavra novamente, quero ver o mesmo cartão neutro da entrega inicial exibindo apenas minha palavra secreta (visualmente idêntico ao dos **Civis**), para continuar sem saber se sou **Civil** ou **Desenrolado**.
13. Como **Aluado** consultando meu papel novamente, quero ver o mesmo cartão escuro *Noite do Sertão* (`"VOCÊ É O ALUADO!"` e `"Sem palavra!"`) da entrega inicial, para confirmar meu papel com clareza visual.
14. Como jogador que já conferiu sua palavra ou papel, quero tocar em `"Esconder e voltar"` e retornar diretamente para a tela da **Rodada**, para devolver o celular à roda sem deixar o modo de reconsulta aberto na tela.

### Regras de Uso, Privacidade e Preservação de Estado
15. Como jogador em uma **Partida** longa, quero poder consultar minha palavra quantas vezes precisar durante as **Rodadas**, sem limite de usos nem selo/histórico expondo quem consultou, para que o jogo continue leve e baseado na confiança presencial da roda.
16. Como jogador diferente na mesma **Rodada**, quero poder tocar novamente em `"Rever minha palavra"` logo após outro amigo ter consultado, para que várias pessoas possam relembrar suas palavras quando necessário.
17. Como jogador que consultou sua palavra durante a **Rodada**, quero que o número da **Rodada**, quem começa a dica, eventual aviso de empate anterior e a lista de jogadores vivos permaneçam exatamente iguais ao voltar, para que a consulta nunca interfira no andamento da **Partida**.
18. Como jogador dentro do fluxo de reconsulta, quero continuar tendo acesso aos botões `❓ Ajuda` e `Sair` na barra superior, para consultar regras ou encerrar a **Partida** a qualquer momento sem perder consistência.
19. Como jogador na roda, quero que o estado da reconsulta nunca seja salvo em armazenamento persistente, para que, se o aplicativo for fechado e reaberto, nenhuma palavra secreta permaneça exposta na tela.

## Implementation Decisions

- **Motor de regras puro inalterado:** As regras de domínio da **Partida** (fases `reveal`, `round`, `aluado_guess` e `finished`, transições, sorteios, eliminação e **Placar**) não mudam. A funcionalidade de rever palavra é um fluxo puramente de apresentação dentro da fase de **Rodada**, preservando o desacoplamento entre regras e interface (ADR 0001) e a estrutura dos três grupos independentes (ADR 0002).
- **Estado efêmero de UI:** O controle do fluxo de reconsulta (fechado, escolhendo jogador, tela de privacidade do jogador selecionado, cartão revelado do jogador selecionado) vive exclusivamente em estado local/efêmero da camada de interface durante a **Rodada** — nunca é persistido em armazenamento local. Sempre que a fase mudar ou a tela da **Rodada** for desmontada, o estado de reconsulta é descartado.
- **Ponto de entrada na tela da Rodada:** Adicionar um botão secundário compacto `"Rever minha palavra"` no corpo da tela da **Rodada**, posicionado logo abaixo do cartão `"COMEÇA A DICA"` (e acima da grade de eliminação), mantendo a barra superior intacta.
- **Fluxo em tela dedicada de três passos:**
  1. **Seleção de jogador:** Exibe a barra superior da **Partida**, um cabeçalho claro indicando que é o modo de consulta (e não eliminação), a grade apenas com os jogadores vivos e o botão `"Voltar para a rodada"`.
  2. **Tela de privacidade:** Mantém a barra superior da **Partida**, exibe o cartão de proteção com o sprite de mistério e o aviso `"Só [Nome] pode olhar a tela agora..."`, o botão principal `"Ver minha palavra"` e um botão secundário `"Voltar"` para retornar à lista de seleção.
  3. **Cartão revelado:** Mantém a barra superior da **Partida** e reaproveita o mesmo visual de cartão da entrega inicial (cartão claro neutro com sprite de mistério e palavra secreta para **Civil** e **Desenrolado**; cartão escuro *Noite do Sertão* com sprite animado, badge `"VOCÊ É O ALUADO!"` e `"Sem palavra!"` para **Aluado**), com o botão principal `"Esconder e voltar"` retornando diretamente para a tela da **Rodada**.
- **Reuso visual da revelação:** Compartilhar o conteúdo visual dos cartões de privacidade e de revelação entre a entrega inicial e a reconsulta na **Rodada** para garantir paridade visual (*Cordel Pixelado*) e evitar divergência entre os dois fluxos.
- **Atualização de texto na entrega inicial:** Substituir a frase *"Memorize sua palavra — não é possível consultar depois!"* por *"Memorize sua palavra — se esquecer, dá para consultar de novo na rodada."* na tela de entrega inicial.
- **Documentação de domínio inalterada:** Nenhuma nova entrada no glossário e nenhuma nova ADR são necessárias, pois a funcionalidade reutiliza integralmente a terminologia e a arquitetura existentes.

## Testing Decisions

- **O que define um bom teste aqui:** Validar exclusivamente o comportamento observável pela pessoa usuária (botões, textos, transições entre passos, proteção de privacidade, filtro de jogadores vivos e preservação do estado da **Rodada**), sem acoplar os testes a detalhes internos de implementação ou estado privado de componentes.
- **Fronteira única de teste (seam):** Reutilizar exclusivamente a fronteira de mais alto nível já existente — o componente raiz do aplicativo com armazenamento chave-valor em memória, fonte aleatória determinística e lista controlada de **Pares de Palavras** — sem criar nenhuma seam nova.
- **Cenários cobertos na suíte de integração de UI:**
  - Texto atualizado na entrega inicial e ausência do botão `"Rever minha palavra"` durante a fase inicial de revelação.
  - Exibição do botão `"Rever minha palavra"` na tela da **Rodada** e abertura da tela dedicada listando apenas os **jogadores vivos** (verificando após uma eliminação que o jogador eliminado não aparece na lista de reconsulta).
  - Fluxo completo de 3 passos para **Civil**, **Desenrolado** (palavra secreta sem indicação de papel) e **Aluado** (cartão escuro `"VOCÊ É O ALUADO!"` e `"Sem palavra!"`).
  - Retornos seguros: `"Voltar para a rodada"` na seleção, `"Voltar"` na tela de privacidade retornando à lista sem revelar nada, e `"Esconder e voltar"` retornando diretamente para a tela da **Rodada** com número da rodada e jogador inicial preservados.
  - Múltiplas reconsultas livres (mesmo jogador repetindo e jogadores diferentes consultando na mesma **Rodada**) e funcionamento normal de `❓ Ajuda` e `Sair` durante o fluxo.
- **Rede de segurança:** Manter verdes as suítes unitárias existentes do motor de regras, placar e armazenamento, além da checagem estática de tipos.
- **Prior art no repositório:** A suíte de integração de UI existente na raiz do projeto com React Native Testing Library já define os helpers determinísticos para iniciar uma **Partida**, avançar pela entrega inicial e interagir com a **Rodada**.

## Out of Scope

- Permitir reconsulta durante a fase inicial de entrega de palavras (`reveal`), durante a tela de revelação do eliminado ou durante o **Palpite do Aluado**.
- Permitir que jogadores já eliminados consultem sua palavra ou papel.
- Limite de consultas por jogador, contadores ou histórico/indicadores visuais mostrando quem consultou.
- Gesto de segurar pressionado (*hold-to-reveal*), PIN/senha ou bloqueio biométrico para ver a palavra.
- Alterações em regras de jogo, pontuação do **Placar**, **Como jogar**, glossário ou ADRs.

## Further Notes

- Esta especificação respeita o vocabulário canônico do glossário do projeto (`Civil`, `Desenrolado`, `Aluado`, `Sessão`, `Partida`, `Rodada`, `Palpite do Aluado`, `Placar`, `Par de Palavras`) e as ADRs vigentes (`0001-react-native-expo-stack` e `0002-three-separate-groups`).
- O guia de design *"Cordel Pixelado"* deve ser seguido na estilização da tela dedicada de seleção e dos botões secundários.
