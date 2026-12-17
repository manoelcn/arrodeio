# 01: Base Expo e primeira Partida jogável (Civis vs. Gaiatos)

**What to build:** Um grupo de 3 a 16 pessoas consegue abrir o Arrodeio no Android ou iOS (via Expo Go), cadastrar seus nomes, iniciar uma **Partida** entre **Civis** e **Gaiatos** usando um conjunto inicial de **Pares Padrão**, passar o celular de mão em mão revelando e escondendo a palavra de cada jogador sem vazar papéis, ver quem começa cada **Rodada**, registrar eliminações com confirmação revelando o papel de quem saiu e chegar ao resumo final da **Partida** quando **Civis** ou **Gaiatos** vencem — já com tema claro em tons quentes, alto contraste e testes automatizados sobre as fronteiras `KeyValueStore` e `RandomSource`.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] Projeto React Native + Expo + TypeScript inicializado, rodando offline em Android/iOS (Expo Go) e com estrutura compatível com Web (ADR 0001), mantendo identificadores técnicos em inglês com os papéis nomeados exatamente como `civil`, `gaiato` e `aluado` e interface em português do Brasil.
- [ ] Fronteiras de teste `KeyValueStore` (respaldada por `AsyncStorage` em produção) e `RandomSource` disponíveis desde a base para testes determinísticos e sem dependência de ambiente nativo.
- [ ] Tema único claro em tons quentes com fonte grande e alto contraste aplicado às telas iniciais do jogo.
- [ ] Tela de configuração de **Sessão** aceita entre 3 e 16 jogadores e impede iniciar com nomes vazios ou duplicados.
- [ ] Ao iniciar uma **Partida**, o aplicativo sorteia um **Par de Palavras** de um conjunto inicial de **Pares Padrão**, escolhe aleatoriamente qual palavra vai para os **Civis** e qual vai para os **Gaiatos**, e distribui os papéis aleatoriamente.
- [ ] Fluxo de entrega secreta mostra *"Passe o celular para [Nome]"* antes de revelar a palavra, esconde a palavra ao avançar para o próximo jogador e não permite reconsultar a palavra durante a **Partida**.
- [ ] Em cada **Rodada**, o aplicativo sorteia e destaca quem começa a dar a dica (sem cronômetro), lista os jogadores vivos e exige confirmação antes de efetivar uma eliminação e revelar o papel do jogador eliminado.
- [ ] A **Partida** encerra automaticamente quando **Civis** vencem (nenhum **Gaiato** vivo) ou **Gaiatos** vencem (no máximo 1 **Civil** vivo), exibindo o resumo com facção vencedora, motivo da vitória, palavra dos **Civis**, palavra dos **Gaiatos** e papel real de cada jogador.
- [ ] Testes automatizados cobrem o motor de regras e o fluxo principal de tela de uma **Partida** completa (**Civis** vencendo e **Gaiatos** vencendo).
