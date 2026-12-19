import React from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ALUADO_WIN_POINTS,
  CIVIL_WIN_POINTS,
  DESENROLADO_WIN_POINTS,
} from '../game/scoreboard';
import { theme } from '../theme/theme';
import { PixelSprite } from './PixelSprite';
import { PrimaryButton } from './PrimaryButton';

interface HowToPlayModalProps {
  readonly visible: boolean;
  readonly onClose: () => void;
}

export function HowToPlayModal({ visible, onClose }: HowToPlayModalProps) {
  if (!visible) {
    return null;
  }

  return (
    <Modal
      visible={visible}
      animationType="slide"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.topBar}>
          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel="Voltar"
            style={styles.backHit}
          >
            <Text style={styles.backText}>← Voltar</Text>
          </Pressable>
          <Text style={styles.headerTitle}>COMO JOGAR</Text>
          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel="Fechar"
            style={({ pressed }) => [
              styles.closeButton,
              pressed && styles.closeButtonPressed,
            ]}
          >
            <Text style={styles.closeButtonText}>Fechar ✕</Text>
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.card}>
            <Text style={[styles.sectionTag, { color: theme.colors.primary }]}>
              1. OS 3 PAPÉIS
            </Text>

            <View style={[styles.roleBlock, styles.civilBlock]}>
              <View style={styles.roleHeader}>
                <View style={styles.spriteThumb}>
                  <PixelSprite name="civil" size={32} />
                </View>
                <Text style={[styles.roleTitle, { color: theme.colors.mandacaru }]}>
                  Civil (+{CIVIL_WIN_POINTS} pts)
                </Text>
              </View>
              <Text style={styles.bodyText}>
                Todos recebem a mesma palavra principal, sem saber qual é o seu
                papel. Vencem quando eliminam todos os Desenrolados e Aluados.
              </Text>
            </View>

            <View style={[styles.roleBlock, styles.desenroladoBlock]}>
              <View style={styles.roleHeader}>
                <View style={styles.spriteThumb}>
                  <PixelSprite name="desenrolado" size={32} />
                </View>
                <Text style={[styles.roleTitle, { color: theme.colors.desenrolado }]}>
                  Desenrolado (+{DESENROLADO_WIN_POINTS} pts)
                </Text>
              </View>
              <Text style={styles.bodyText}>
                Recebe uma palavra parecida com a dos Civis, sem saber que é
                Desenrolado. Forma uma facção própria e nunca vence junto com
                Aluados.
              </Text>
            </View>

            <View style={[styles.roleBlock, styles.aluadoBlock]}>
              <View style={styles.roleHeader}>
                <View style={[styles.spriteThumb, styles.spriteThumbNight]}>
                  <PixelSprite name="aluado" size={32} />
                </View>
                <Text style={[styles.roleTitle, { color: theme.colors.aluado }]}>
                  Aluado (+{ALUADO_WIN_POINTS} pts)
                </Text>
              </View>
              <Text style={styles.bodyText}>
                Não recebe palavra e tenta descobrir ouvindo a roda. Forma uma
                facção independente e nunca vence junto com Desenrolados.
              </Text>
            </View>
          </View>

          <View style={styles.card}>
            <Text style={[styles.sectionTag, { color: theme.colors.mandacaru }]}>
              2. RODADAS E EMPATE
            </Text>
            <Text style={styles.bodyText}>
              O app sorteia quem começa (o Aluado nunca começa a 1ª Rodada).
              Cada um dá 1 dica no sentido horário e a roda vota abertamente em
              quem sai.
            </Text>
            <Text style={styles.bodyText}>
              Em empate, façam um segundo turno rápido só entre os empatados; se
              persistir, toque em{' '}
              <Text style={styles.bold}>Empate — ninguém saiu</Text>.
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={[styles.sectionTag, { color: theme.colors.aluado }]}>
              3. CONDIÇÕES DE VITÓRIA &amp; PALPITE
            </Text>
            <Text style={styles.bodyText}>
              • <Text style={styles.bold}>Civis:</Text> eliminam todos os
              Desenrolados e Aluados.
            </Text>
            <Text style={styles.bodyText}>
              • <Text style={styles.bold}>Desenrolados:</Text> 0 Aluados vivos e
              no máximo 1 Civil vivo.
            </Text>
            <Text style={styles.bodyText}>
              • <Text style={styles.bold}>Aluados:</Text> acertam o{' '}
              <Text style={styles.bold}>Palpite do Aluado</Text> ao sair ou
              ficam sem Desenrolados e com no máximo 1 Civil vivo.
            </Text>
            <Text style={styles.bodyText}>
              • <Text style={styles.bold}>Duelo 1×1 (1 Desenrolado × 1 Aluado):</Text>{' '}
              Palpite final do Aluado pela palavra dos Civis decide tudo!
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={[styles.sectionTag, { color: theme.colors.primary }]}>
              4. PLACAR DA SESSÃO
            </Text>
            <View style={styles.scoreRow}>
              <Text style={styles.scoreLabel}>Vitória dos Civis</Text>
              <Text style={styles.scoreValue}>+{CIVIL_WIN_POINTS} pts</Text>
            </View>
            <View style={styles.scoreRow}>
              <Text style={styles.scoreLabel}>Vitória dos Desenrolados</Text>
              <Text style={styles.scoreValue}>+{DESENROLADO_WIN_POINTS} pts</Text>
            </View>
            <View style={styles.scoreRow}>
              <Text style={styles.scoreLabel}>Vitória dos Aluados (sobrevivência)</Text>
              <Text style={styles.scoreValue}>+{ALUADO_WIN_POINTS} pts</Text>
            </View>
            <View style={[styles.scoreRow, styles.scoreRowLast]}>
              <Text style={styles.scoreLabel}>Palpite do Aluado (só quem acertou)</Text>
              <Text style={styles.scoreValue}>+{ALUADO_WIN_POINTS} pts</Text>
            </View>
          </View>

          <PrimaryButton label="Entendi, voltar" onPress={onClose} />
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderBottomWidth: 2,
    borderBottomColor: theme.colors.ink,
    backgroundColor: theme.colors.sol,
  },
  backHit: {
    paddingVertical: 4,
    paddingRight: 8,
  },
  backText: {
    fontFamily: theme.fonts.sansExtraBold,
    fontSize: 13,
    color: theme.colors.ink,
  },
  headerTitle: {
    fontFamily: theme.fonts.pixelBold,
    fontSize: 13,
    color: theme.colors.ink,
    letterSpacing: 0.4,
  },
  closeButton: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    backgroundColor: theme.colors.surface,
    borderWidth: 2,
    borderColor: theme.colors.ink,
  },
  closeButtonPressed: {
    backgroundColor: theme.colors.surfaceMuted,
  },
  closeButtonText: {
    fontFamily: theme.fonts.sansBold,
    fontSize: 12,
    color: theme.colors.ink,
  },
  content: {
    padding: theme.spacing.md,
    gap: theme.spacing.sm,
    paddingBottom: theme.spacing.xl,
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    borderWidth: 2,
    borderColor: theme.colors.ink,
    padding: 14,
    gap: 10,
  },
  sectionTag: {
    fontFamily: theme.fonts.pixelBold,
    fontSize: 11,
    letterSpacing: 0.5,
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
    width: 38,
    height: 38,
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
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.sm,
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.borderSubtle,
  },
  scoreRowLast: {
    borderBottomWidth: 0,
  },
  scoreLabel: {
    flex: 1,
    fontFamily: theme.fonts.sansBold,
    fontSize: 13,
    color: theme.colors.text,
  },
  scoreValue: {
    fontFamily: theme.fonts.pixelBold,
    fontSize: 12,
    color: theme.colors.primary,
  },
});
