import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  ALUADO_WIN_POINTS,
  CIVIL_WIN_POINTS,
  DESENROLADO_WIN_POINTS,
} from '../game/scoreboard';
import { motion } from '../theme/motion';
import { theme } from '../theme/theme';
import { CordelCard } from './CordelCard';
import { PrimaryButton } from './PrimaryButton';
import { TactilePressable } from './TactilePressable';

interface HowToPlayModalProps {
  readonly visible: boolean;
  readonly onClose: () => void;
}

export function HowToPlayModal({ visible, onClose }: HowToPlayModalProps) {
  const cardAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) {
      cardAnim.setValue(0);
      return;
    }
    cardAnim.setValue(0);
    const animation = Animated.spring(cardAnim, {
      toValue: 1,
      ...motion.spring.pop,
    });
    animation.start();
    return () => {
      animation.stop();
    };
  }, [visible, cardAnim]);

  if (!visible) {
    return null;
  }

  const cardScale = cardAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.92, 1],
  });
  const cardTranslateY = cardAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [18, 0],
  });

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Animated.View
          style={[
            styles.modalWrapper,
            {
              opacity: cardAnim,
              transform: [{ translateY: cardTranslateY }, { scale: cardScale }],
            },
          ]}
        >
          <CordelCard
            size="md"
            backgroundColor={theme.colors.background}
            contentStyle={styles.modalCard}
          >
            <View style={styles.topBar}>
              <Text style={styles.headerTitle}>COMO JOGAR</Text>
              <TactilePressable
                onPress={onClose}
                accessibilityRole="button"
                accessibilityLabel="Fechar"
                style={styles.closeButton}
                pressedStyle={styles.closeButtonPressed}
                pressTranslateY={1.5}
                pressScale={0.92}
              >
                <Text style={styles.closeButtonText}>✕</Text>
              </TactilePressable>
            </View>

          <ScrollView contentContainerStyle={styles.content}>
            <View style={[styles.roleBox, styles.civilBox]}>
              <Text style={styles.bodyText}>
                <Text style={[styles.roleLabel, { color: theme.colors.mandacaru }]}>
                  CIVIL (+{CIVIL_WIN_POINTS} pts):
                </Text>{' '}
                Todos recebem a mesma palavra. Vencem quando eliminam todos os
                Desenrolados e Aluados.
              </Text>
            </View>

            <View style={[styles.roleBox, styles.desenroladoBox]}>
              <Text style={styles.bodyText}>
                <Text
                  style={[styles.roleLabel, { color: theme.colors.desenrolado }]}
                >
                  DESENROLADO (+{DESENROLADO_WIN_POINTS} pts):
                </Text>{' '}
                Recebe uma palavra parecida sem saber. Vence com 0 Aluados e no
                máximo 1 Civil vivo.
              </Text>
            </View>

            <View style={[styles.roleBox, styles.aluadoBox]}>
              <Text style={styles.bodyText}>
                <Text style={[styles.roleLabel, { color: theme.colors.aluado }]}>
                  ALUADO (+{ALUADO_WIN_POINTS} pts):
                </Text>{' '}
                Não recebe palavra! Vence acertando o Palpite do Aluado ao sair
                ou sobrevivendo sem Desenrolados e com no máximo 1 Civil.
              </Text>
            </View>

            <View style={styles.tieBox}>
              <Text style={styles.bodyText}>
                <Text style={styles.bold}>Empate &amp; Duelo 1×1:</Text> Em caso
                de empate, façam um 2º turno rápido; se persistir, ninguém sai.
                Se sobrar 1 Desenrolado × 1 Aluado, o Aluado faz o palpite final
                pela palavra dos Civis!
              </Text>
            </View>

            <Text style={styles.preserveNote}>
              O estado da sua partida continua salvo atrás desta janela.
            </Text>
          </ScrollView>

          <View style={styles.footer}>
            <PrimaryButton
              label="Voltar pra partida"
              tone="barro"
              size="sm"
              onPress={onClose}
            />
          </View>
          </CordelCard>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: theme.colors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.md,
  },
  modalWrapper: {
    width: '100%',
    maxWidth: 380,
    maxHeight: '85%',
  },
  modalCard: {
    maxHeight: '100%',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 2,
    borderBottomColor: theme.colors.ink,
    backgroundColor: theme.colors.sol,
  },
  headerTitle: {
    fontFamily: theme.fonts.pixelBold,
    fontSize: 13,
    color: theme.colors.ink,
    letterSpacing: 0.4,
  },
  closeButton: {
    width: 30,
    height: 30,
    borderRadius: 9,
    backgroundColor: theme.colors.surface,
    borderWidth: 2,
    borderColor: theme.colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButtonPressed: {
    backgroundColor: theme.colors.surfaceMuted,
  },
  closeButtonText: {
    fontFamily: theme.fonts.sansExtraBold,
    fontSize: 13,
    color: theme.colors.ink,
  },
  content: {
    padding: 14,
    gap: 10,
  },
  roleBox: {
    padding: 10,
    borderRadius: theme.radius.sm,
    borderWidth: 1.5,
  },
  civilBox: {
    backgroundColor: theme.colors.mandacaruSoft,
    borderColor: theme.colors.mandacaru,
  },
  desenroladoBox: {
    backgroundColor: theme.colors.desenroladoSoft,
    borderColor: theme.colors.desenrolado,
  },
  aluadoBox: {
    backgroundColor: theme.colors.aluadoSoft,
    borderColor: theme.colors.aluado,
  },
  tieBox: {
    padding: 10,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.surface,
    borderWidth: 1.5,
    borderColor: 'rgba(31, 22, 41, 0.25)',
  },
  roleLabel: {
    fontFamily: theme.fonts.sansExtraBold,
  },
  bodyText: {
    fontFamily: theme.fonts.sansMedium,
    fontSize: 12.5,
    color: theme.colors.text,
    lineHeight: 18,
  },
  bold: {
    fontFamily: theme.fonts.sansExtraBold,
    color: theme.colors.ink,
  },
  preserveNote: {
    fontFamily: theme.fonts.sansSemiBold,
    fontSize: 11,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  footer: {
    paddingHorizontal: 14,
    paddingBottom: 14,
    paddingTop: 4,
  },
});
