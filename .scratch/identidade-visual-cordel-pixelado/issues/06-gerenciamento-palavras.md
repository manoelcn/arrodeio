# 06: Gerenciamento de Palavras (Pares Padrão e Meus Pares)

**What to build:** Alinhar a tela de **Palavras e Histórico** ao guia "Cordel Pixelado": cabeçalho em cordel com `← Início`, título `PALAVRAS` e botão compacto `↻ Hist.`, abas `Meus Pares` e `Padrão` com sombra dura no estado ativo, formulário de criação/edição e lista de **Meus Pares** com cartões e botões táteis, e aba somente leitura de **Pares Padrão** exibindo o status de uso no histórico (`LIVRE` / `USADO`) e usando exclusivamente o vocabulário do glossário (**Pares Padrão**, sem *"Baralho oficial"*).

**Blocked by:** 01: Fundações "Cordel Pixelado", Tela Inicial e Configurar Sessão

**Status:** ready-for-agent

- [ ] O cabeçalho em cordel exibe `← Início`, `PALAVRAS` e `↻ Hist.` no estilo do guia, com abas `Meus Pares (N)` e `Padrão (N)` destacando a aba ativa com fundo *Sol de Natal* e sombra dura.
- [ ] A aba **Meus Pares** permite criar, editar e excluir pares com validações de palavra vazia, palavras iguais e par duplicado usando o novo visual de cartões e botões táteis.
- [ ] A aba **Padrão** exibe os **Pares Padrão** em modo somente leitura com texto aderente ao glossário (sem usar *"Baralho oficial"*) e indicação clara de quais pares já foram usados no histórico.
- [ ] O botão `↻ Hist.` reinicia o histórico de pares usados conforme o comportamento existente.
- [ ] Os testes de integração de UI cobrem navegação, CRUD de **Meus Pares**, visualização de **Pares Padrão** e reinício do histórico, com `typecheck` verde.
