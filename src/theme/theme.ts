export const theme = {
  colors: {
    // Paleta Cordel Pixelado (RN)
    background: '#FAF3E3', // Papel de Cordel
    surface: '#FFFFFF',
    surfaceMuted: '#EFE4CC', // Cordel Dark
    ink: '#1F1629', // Tinta Xilo
    border: '#1F1629',
    borderSubtle: '#DFD1B5',
    night: '#191322', // Noite do Sertão
    nightCard: '#261D34',

    // Ações e destaques
    primary: '#D95B38', // Barro Potiguar
    primaryPressed: '#B84728',
    primaryText: '#FFFFFF',
    sol: '#F4A926', // Sol de Natal
    solPressed: '#D99116',
    solSoft: '#FCE8B8',

    // Texto
    text: '#1F1629',
    textSecondary: '#574B66',

    // Superfícies de destaque e alerta
    accentBg: '#FCE8B8',
    accentBorder: '#1F1629',
    danger: '#E63946', // Vermelho Pimenta
    dangerPressed: '#C42834',
    dangerBg: '#FDE8EA',

    // Papéis (cores assinatura)
    mandacaru: '#2D936C', // Civil / Sucesso
    mandacaruSoft: '#E2F4EC',
    desenrolado: '#E63946', // Desenrolado / Alerta
    desenroladoSoft: '#FDE8EA',
    aluado: '#7C5CFF', // Luar do Sertão / Aluado
    aluadoPressed: '#6343E0',
    aluadoSoft: '#EFEAFF',

    // Badges de papel (alto contraste)
    civilBadgeBg: '#2D936C',
    civilBadgeText: '#FFFFFF',
    desenroladoBadgeBg: '#E63946',
    desenroladoBadgeText: '#FFFFFF',
    aluadoBadgeBg: '#7C5CFF',
    aluadoBadgeText: '#FFFFFF',

    overlay: 'rgba(31, 22, 41, 0.62)',
  },
  spacing: {
    xs: 6,
    sm: 12,
    md: 18,
    lg: 24,
    xl: 32,
  },
  radius: {
    sm: 12,
    md: 18,
    lg: 24,
    pill: 999,
  },
  borderWidth: {
    subtle: 1.5,
    card: 2.5,
    strong: 3,
  },
  fontSize: {
    micro: 12,
    caption: 14,
    body: 16,
    subtitle: 19,
    title: 26,
    hero: 34,
  },
  fonts: {
    pixel: 'Silkscreen_400Regular',
    pixelBold: 'Silkscreen_700Bold',
    displayMedium: 'Fredoka_500Medium',
    displaySemiBold: 'Fredoka_600SemiBold',
    displayBold: 'Fredoka_700Bold',
    sans: 'PlusJakartaSans_400Regular',
    sansMedium: 'PlusJakartaSans_500Medium',
    sansSemiBold: 'PlusJakartaSans_600SemiBold',
    sansBold: 'PlusJakartaSans_700Bold',
    sansExtraBold: 'PlusJakartaSans_800ExtraBold',
  },
  // Sombra dura tátil (xilogravura / neo-retro) compatível com iOS, Android e Web
  cardFrame: {
    borderWidth: 2.5,
    borderColor: '#1F1629',
    borderRightWidth: 4.5,
    borderBottomWidth: 5.5,
  },
  cardFrameSm: {
    borderWidth: 2,
    borderColor: '#1F1629',
    borderRightWidth: 3.5,
    borderBottomWidth: 4,
  },
  buttonFrame: {
    borderWidth: 3,
    borderColor: '#1F1629',
    borderBottomWidth: 6,
  },
  buttonFramePressed: {
    borderBottomWidth: 3,
    transform: [{ translateY: 3 }],
  },
} as const;
