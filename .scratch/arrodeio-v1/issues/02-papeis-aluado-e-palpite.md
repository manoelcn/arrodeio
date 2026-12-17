# 02: Ajuste de papéis, Aluado e Palpite do Aluado

**What to build:** O grupo passa a jogar o Arrodeio completo com as três facções independentes (**Civis**, **Gaiatos** e **Aluados** — ADR 0002): a configuração da **Sessão** sugere automaticamente a quantidade equilibrada de papéis para 3 a 16 jogadores e permite ajuste manual dentro das regras de segurança; na entrega secreta, o **Aluado** vê claramente que é o **Aluado** e não recebe palavra; o **Aluado** nunca começa a 1ª **Rodada** (mas pode começar da 2ª em diante); ao ser eliminado ou no duelo final `1 Gaiato × 1 Aluado`, ele digita o **Palpite do Aluado** com conferência exata normalizada sem vazar a palavra dos **Civis** caso erre.

**Blocked by:** 01: Base Expo e primeira Partida jogável (Civis vs. Gaiatos)

**Status:** ready-for-agent

- [ ] A configuração da **Sessão** aplica automaticamente a distribuição sugerida de **Gaiatos** e **Aluados** por quantidade de jogadores (3–4: 1G/0A; 5–6: 1G/1A; 7–8: 2G/1A; 9–11: 2G/2A; 12–14: 3G/2A; 15–16: 3G/3A).
- [ ] Controles `+`/`-` permitem ajustar **Gaiatos** e **Aluados** manualmente (inclusive 0 **Gaiatos** com 1+ **Aluados**, ou 0 **Aluados** com 1+ **Gaiatos**), bloqueando qualquer configuração com menos de 1 não-Civil, menos de 2 **Civis** ou `civis <= gaiatos + aluados`.
- [ ] Em **Partidas** com 0 **Gaiatos**, o aplicativo sorteia uma das palavras de um **Par de Palavras** para os **Civis** e, no resumo final, exibe apenas a palavra dos **Civis**.
- [ ] Na entrega secreta de palavras, cada **Aluado** vê o aviso explícito de que é **Aluado** e não tem palavra.
- [ ] Na 1ª **Rodada**, o sorteio de quem começa nunca seleciona um **Aluado**; a partir da 2ª **Rodada**, qualquer jogador vivo (inclusive **Aluado**) pode ser sorteado.
- [ ] Quando um **Aluado** é eliminado, o aplicativo abre a tela de **Palpite do Aluado** para digitar a palavra dos **Civis** e valida por correspondência exata normalizada (ignorando maiúsculas, acentos, pontuação e espaços extras, sem tolerância a erro de letra).
- [ ] Se o **Aluado** acertar o **Palpite do Aluado**, a **Partida** termina imediatamente com vitória dos **Aluados**; se errar, a palavra dos **Civis** permanece oculta e a **Partida** continua (ou encerra com vitória dos **Civis** se não houver mais **Gaiatos** nem **Aluados** vivos).
- [ ] Condições de vitória respeitam as três facções separadas (ADR 0002): **Civis** vencem sem **Gaiatos** nem **Aluados** vivos; **Gaiatos** vencem sem **Aluados** vivos e com no máximo 1 **Civil** vivo; **Aluados** vencem por palpite correto ou sem **Gaiatos** vivos e com no máximo 1 **Civil** vivo; com `1 Civil + 1 Gaiato + 1 Aluado` a **Partida** continua; no duelo final `1 Gaiato × 1 Aluado` (0 **Civis**), o **Aluado** recebe um **Palpite do Aluado** decisivo (acerto = **Aluados** vencem, erro = **Gaiatos** vencem).
- [ ] Testes automatizados cobrem a distribuição sugerida/limites manuais, sorteio de quem começa na 1ª e 2ª **Rodadas**, normalização exata do **Palpite do Aluado** (incluindo rejeição de par curto como *Pato* vs. *Gato*), cenário `1C + 1G + 1A`, duelo final `1G × 1A` e o fluxo de tela do **Palpite do Aluado**.
