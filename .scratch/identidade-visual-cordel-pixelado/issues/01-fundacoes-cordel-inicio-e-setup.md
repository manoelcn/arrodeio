# 01: Fundações "Cordel Pixelado", Tela Inicial e Configurar Sessão

**What to build:** Estabelecer a base visual "Cordel Pixelado" reutilizável em todo o aplicativo — fundo pontilhado sutil de papel de cordel na raiz, cartões com bordas escuras e sombras duras deslocadas consistentes (padrão e compacto), botões táteis com afundamento ao pressionar, badges de papel unificados, modal de confirmação no estilo cordel e animação `pixelBob` em passos discretos nos sprites 16×16 (removendo componentes visuais legados sem uso). Aplicar essa base imediatamente na **Tela Inicial** (corrigindo a borda faltante no cartão central do elenco e ajustando o subtítulo para respeitar o glossário sem o termo *"impostor"*) e concluir/harmonizar a tela de **Configurar Sessão** (preservando as melhorias locais já em andamento na lista de jogadores, distribuição de papéis, seleção de **Pares de Palavras** e **Placar** acumulado). Também sincronizar os dois textos divergentes do guia de design em HTML com o glossário do projeto (**Pares Padrão** e subtítulo sem *"impostor"*).

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] Todas as telas exibem o fundo claro quente com textura pontilhada sutil de papel de cordel (grade 20×20px) sem interferir nos toques.
- [ ] Existem componentes compartilhados de cartão com sombra dura (padrão 6px e compacto 4px), botão tátil (sombra inferior 5px com afundamento ao pressionar) e badge de papel, e componentes visuais legados sem uso são removidos.
- [ ] O componente de sprite pixel art suporta animação `pixelBob` em passos discretos, aplicada no elenco da **Tela Inicial**.
- [ ] A **Tela Inicial** exibe borda escura completa no cartão central do elenco e subtítulo aderente ao glossário (ex.: *"O jogo de dedução do nosso jeito"*, sem *"impostor"*).
- [ ] A tela de **Configurar Sessão** mantém as melhorias locais em andamento e usa os componentes compartilhados de sombra dura, incluindo cabeçalho em cordel e cartão de **Placar** acumulado quando houver pontos na **Sessão**.
- [ ] Os modais de confirmação de ação usam o estilo de cartão em papel de cordel com borda grossa e sombra dura sobre fundo escurecido.
- [ ] O guia de design em HTML tem os dois textos divergentes atualizados para **Pares Padrão** e subtítulo sem *"impostor"*.
- [ ] Todos os testes existentes e a checagem de tipos passam sem erros.
