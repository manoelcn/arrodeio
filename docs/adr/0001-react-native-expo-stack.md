# Usar React Native com Expo e TypeScript como stack do aplicativo

O Arrodeio precisa rodar offline em Android e iOS, manter a porta aberta para uma versão Web no futuro e ser acessível para uma pessoa iniciante em desenvolvimento mobile trabalhando no Linux. Decidimos usar React Native com Expo (em TypeScript) porque permite manter uma única base de código para Android, iOS e Web, testar diretamente em celulares físicos com o Expo Go sem exigir um Mac no início e aprender uma stack amplamente documentada.

## Considered Options

- **PWA (Web app offline)**: Mais simples de publicar por dispensar lojas de aplicativos, mas não entrega um aplicativo nativo na Play Store / App Store.
- **Flutter (Dart)**: Excelente suporte a Android e iOS, mas exige aprender Dart e produz builds Web mais pesados para um app simples de texto e cartões.

## Consequences

- O código de regras do jogo deve ficar desacoplado da interface para facilitar testes e eventual exportação Web.
- Para publicar na App Store no futuro será necessário usar build em nuvem (ex.: EAS Build) ou um Mac, além da conta de desenvolvedor Apple.
