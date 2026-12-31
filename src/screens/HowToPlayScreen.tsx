import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { CordelCard } from '../components/CordelCard';
import { PixelSprite } from '../components/PixelSprite';
import { TactilePressable } from '../components/TactilePressable';
import {
  ALUADO_WIN_POINTS,
  CIVIL_WIN_POINTS,
  DESENROLADO_WIN_POINTS,
} from '../game/scoreboard';
import { theme } from '../theme/theme';

interface HowToPlayScreenProps {
  readonly onBack: () => void;
}

export function HowToPlayScreen({ onBack }: HowToPlayScreenProps) {
  return (
    <View style={styles.screen}>
      <View style={styles.topBar}>
        <TactilePressable
          onPress={onBack}
          accessibilityRole="button"
          style={styles.backButton}
          pressedStyle={styles.buttonPressed}
          pressTranslateY={1.5}
          pressScale={0.95}
        >
          <Text style={styles.backText}>← Início</Text>
        </TactilePressable>

        <Text style={styles.headerTitle}>COMO JOGAR</Text>

        <View style={styles.topBarSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <CordelCard size="sm" contentStyle={styles.card}>
          <Text style={[styles.sectionTag, { color: theme.colors.primary }]}>
            1. PASSA-CELULAR E PAPÉIS
          </Text>
          <Text style={styles.bodyText}>
            Passe o celular de mão em mão para cada jogador ver sua palavra em
            segredo. Só o <Text style={styles.bold}>Aluado</Text> sabe qual é o
            seu papel desde o começo!
          </Text>

          <View style={[styles.roleBlock, styles.civilBlock]}>
            <View style={styles.roleHeader}>
              <View style={styles.spriteThumb}>
                <PixelSprite name="civil" size={30} />
              </View>
              <Text style={[styles.roleTitle, { color: theme.colors.mandacaru }]}>
                Civil (+{CIVIL_WIN_POINTS} pts)
              </Text>
            </View>
            <Text style={styles.bodyText}>
              Todos os Civis recebem a mesma palavra principal, sem saber qual é
              o seu papel.
            </Text>
          </View>

          <View style={[styles.roleBlock, styles.desenroladoBlock]}>
            <View style={styles.roleHeader}>
              <View style={styles.spriteThumb}>
                <PixelSprite name="desenrolado" size={30} />
              </View>
              <Text
                style={[styles.roleTitle, { color: theme.colors.desenrolado }]}
              >
                Desenrolado (+{DESENROLADO_WIN_POINTS} pts)
              </Text>
            </View>
            <Text style={styles.bodyText}>
              Recebe uma palavra parecida com a dos Civis, sem saber que é
              Desenrolado. Nunca vence junto com Aluados.
            </Text>
          </View>

          <View style={[styles.roleBlock, styles.aluadoBlock]}>
            <View style={styles.roleHeader}>
              <View style={[styles.spriteThumb, styles.spriteThumbNight]}>
                <PixelSprite name="aluado" size={30} />
              </View>
              <Text style={[styles.roleTitle, { color: theme.colors.aluado }]}>
                Aluado (+{ALUADO_WIN_POINTS} pts)
              </Text>
            </View>
            <Text style={styles.bodyText}>
              Não recebe palavra e precisa disfarçar ouvindo a galera. Forma um
              grupo independente e nunca vence junto com Desenrolados.
            </Text>
          </View>
        </CordelCard>

        <CordelCard size="sm" contentStyle={styles.card}>
          <Text style={[styles.sectionTag, { color: theme.colors.mandacaru }]}>
            2. DICAS, VOTAÇÃO E EMPATE
          </Text>
          <Text style={styles.bodyText}>
            O app sorteia quem começa a falar (por padrão, o Aluado nunca começa
            a 1ª Rodada, mas você pode liberar isso ao montar a Sessão).
            Seguindo na roda (no sentido horário ou anti-horário), cada jogador
            vivo dá 1 dica curta sem falar a própria palavra.
          </Text>
          <Text style={styles.bodyText}>
            Depois das dicas, a galera debate e vota abertamente em quem sai. Em
            caso de empate, façam um segundo turno rápido só entre os empatados;
            se persistir, toque em{' '}
            <Text style={styles.bold}>Empate — ninguém saiu</Text>.
          </Text>
        </CordelCard>

        <CordelCard size="sm" contentStyle={styles.card}>
          <Text style={[styles.sectionTag, { color: theme.colors.aluado }]}>
            3. VITÓRIA, PALPITE E PLACAR
          </Text>
          <Text style={styles.bodyText}>
            • <Text style={styles.bold}>Civis (+{CIVIL_WIN_POINTS} pts):</Text>{' '}
            eliminam todos os Desenrolados e Aluados.
          </Text>
          <Text style={styles.bodyText}>
            •{' '}
            <Text style={styles.bold}>
              Desenrolados (+{DESENROLADO_WIN_POINTS} pts):
            </Text>{' '}
            0 Aluados vivos e no máximo 1 Civil vivo.
          </Text>
          <Text style={styles.bodyText}>
            •{' '}
            <Text style={styles.bold}>Aluados (+{ALUADO_WIN_POINTS} pts):</Text>{' '}
            acertam o <Text style={styles.bold}>Palpite do Aluado</Text> ao sair
            ou sobrevivem sem Desenrolados e com no máximo 1 Civil vivo.
          </Text>
          <Text style={styles.bodyText}>
            •{' '}
            <Text style={styles.bold}>
              Duelo 1×1 (1 Desenrolado × 1 Aluado):
            </Text>{' '}
            sem Civis vivos, o Palpite do Aluado pela palavra dos Civis decide a
            Partida na hora!
          </Text>
        </CordelCard>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 2,
    borderBottomColor: 'rgba(31, 22, 41, 0.15)',
  },
  backButton: {
    backgroundColor: theme.colors.surface,
    borderWidth: 2,
    borderColor: theme.colors.ink,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  buttonPressed: {
    opacity: 0.75,
  },
  backText: {
    fontFamily: theme.fonts.sansExtraBold,
    fontSize: 12,
    color: theme.colors.ink,
  },
  headerTitle: {
    fontFamily: theme.fonts.pixelBold,
    fontSize: 13,
    color: theme.colors.ink,
    letterSpacing: 0.4,
  },
  topBarSpacer: {
    width: 72,
  },
  content: {
    padding: theme.spacing.md,
    gap: 14,
    paddingBottom: theme.spacing.xl,
  },
  card: {
    padding: 14,
    gap: 10,
  },
  sectionTag: {
    fontFamily: theme.fonts.pixelBold,
    fontSize: 11,
    letterSpacing: 0.4,
  },
  roleBlock: {
    gap: 6,
    padding: 10,
    borderRadius: theme.radius.sm,
    borderWidth: 1.5,
  },
  civilBlock: {
    backgroundColor: theme.colors.mandacaruSoft,
    borderColor: theme.colors.mandacaru,
  },
  desenroladoBlock: {
    backgroundColor: theme.colors.desenroladoSoft,
    borderColor: theme.colors.desenrolado,
  },
  aluadoBlock: {
    backgroundColor: theme.colors.aluadoSoft,
    borderColor: theme.colors.aluado,
  },
  roleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  spriteThumb: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: theme.colors.background,
    borderWidth: 1.5,
    borderColor: theme.colors.ink,
    justifyContent: 'center',
    alignItems: 'center',
  },
  spriteThumbNight: {
    backgroundColor: theme.colors.night,
  },
  roleTitle: {
    fontFamily: theme.fonts.sansExtraBold,
    fontSize: 14,
  },
  bodyText: {
    fontFamily: theme.fonts.sansMedium,
    fontSize: 13,
    color: theme.colors.text,
    lineHeight: 20,
  },
  bold: {
    fontFamily: theme.fonts.sansExtraBold,
    color: theme.colors.ink,
  },
});
