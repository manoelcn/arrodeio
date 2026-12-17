# 04: Catálogo de Pares Padrão, Meus Pares e histórico sem repetição

**What to build:** Os jogadores têm à disposição um baralho rico de 80 a 100 **Pares Padrão** curados em português do Brasil (somente leitura) e uma tela dedicada para gerenciar **Meus Pares** (criar, editar e excluir pares ilimitados salvos no aparelho), podendo escolher na **Sessão** se jogam com todos os pares ou apenas com **Meus Pares**, sem repetir **Pares de Palavras** já jogados entre **Partidas** e **Sessões** até esgotar o baralho ativo (com reinício automático ou manual do histórico).

**Blocked by:** 01: Base Expo e primeira Partida jogável (Civis vs. Gaiatos)

**Status:** ready-for-agent

- [ ] O aplicativo inclui de 80 a 100 **Pares Padrão** curados em português do Brasil (palavras claras, simples e preferencialmente no singular), exibidos em modo somente leitura e separados visualmente de **Meus Pares**.
- [ ] Na tela de gerenciamento de palavras, a pessoa usuária pode criar, editar e excluir pares em **Meus Pares**, com persistência local via `KeyValueStore`.
- [ ] O cadastro/edição de **Meus Pares** bloqueia palavras vazias, impede duas palavras iguais no mesmo par (após normalização) e avisa/impede pares duplicados.
- [ ] A configuração de **Sessão** permite escolher entre jogar com **Todos os pares** (**Pares Padrão** + **Meus Pares**) ou **Só Meus Pares**; quando **Meus Pares** estiver vazio, a opção **Só Meus Pares** fica desabilitada com aviso claro.
- [ ] Cada **Par de Palavras** sorteado é registrado no histórico persistido no aparelho para não repetir entre **Partidas** e **Sessões**; ao esgotar todos os pares do filtro ativo, o histórico reinicia automaticamente antes do próximo sorteio.
- [ ] A tela de palavras oferece um botão *"Reiniciar histórico"* para zerar manualmente o histórico de pares já usados.
- [ ] Testes automatizados cobrem o tamanho/integridade dos **Pares Padrão**, CRUD e validações de **Meus Pares**, filtro **Todos** vs. **Só Meus Pares**, não repetição com reinício automático e manual, e o fluxo de UI de cadastrar/editar/excluir um par.
