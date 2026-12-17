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
  GAIATO_WIN_POINTS,
} from '../game/scoreboard';
import { theme } from '../theme/theme';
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
          <Text style={styles.headerTitle}>Como jogar</Text>
          <Pressable
            style={({ pressed }) => [
              styles.closeButton,
              pressed && styles.buttonPressed,
            ]}
            onPress={onClose}
            accessibilityRole="button"
          >
            <Text style={styles.closeButtonText}>Fechar</Text>
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.intro}>
            Arrodeio é um jogo presencial de palavras e dedução jogado em roda
            com um único celular passando de mão em mão.
          </Text>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Papéis e facções</Text>

            <View style={styles.roleBlock}>
              <View style={[styles.roleBadge, styles.civilBadge]}>
                <Text style={[styles.roleBadgeText, styles.civilBadgeText]}>
                  Civil
                </Text>
              </View>
              <Text style={styles.bodyText}>
                Recebe a palavra principal da Partida, igual para todos os
                Civis, sem saber qual é o seu papel.
              </Text>
            </View>

            <View style={styles.roleBlock}>
              <View style={[styles.roleBadge, styles.gaiatoBadge]}>
                <Text style={[styles.roleBadgeText, styles.gaiatoBadgeText]}>
                  Gaiato
                </Text>
              </View>
              <Text style={styles.bodyText}>
                Recebe uma palavra parecida com a dos Civis, sem saber qual é o
                seu papel. Forma uma facção independente e nunca vence junto com
                Aluados.
              </Text>
            </View>

            <View style={styles.roleBlock}>
              <View style={[styles.roleBadge, styles.aluadoBadge]}>
                <Text style={[styles.roleBadgeText, styles.aluadoBadgeText]}>
                  Aluado
                </Text>
              </View>
              <Text style={styles.bodyText}>
                Não recebe palavra e sabe que é o Aluado desde o início. Forma
                uma facção independente e nunca vence junto com Gaiatos.
              </Text>
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Rodadas e dicas</Text>
            <Text style={styles.bodyText}>
              Em cada Rodada, o aplicativo sorteia quem começa a dar uma dica
              curta sobre a própria palavra. Depois, o grupo segue no sentido
              horário na roda física.
            </Text>
            <Text style={styles.bodyText}>
              O Aluado nunca começa a 1ª Rodada, para poder ouvir os outros
              jogadores antes de improvisar. A partir da 2ª Rodada, ele pode ser
              sorteado normalmente.
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Votação aberta e empate</Text>
            <Text style={styles.bodyText}>
              Depois das dicas, todos debatem e votam abertamente em quem
              eliminar. Ao confirmar no aparelho, o papel real do jogador
              eliminado é revelado na hora.
            </Text>
            <Text style={styles.bodyText}>
              Se houver empate na votação, façam um segundo turno rápido apenas
              entre os empatados. Se o empate persistir, toque em &quot;Empate —
              ninguém saiu&quot; para avançar para a próxima Rodada sem
              eliminações.
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Palpite do Aluado</Text>
            <Text style={styles.bodyText}>
              Sempre que um Aluado for eliminado, ele recebe uma chance de
              digitar o Palpite do Aluado tentando adivinhar a palavra dos
              Civis.
            </Text>
            <Text style={styles.bodyText}>
              Se acertar, os Aluados vencem imediatamente. Se errar, a palavra
              dos Civis continua escondida e a Partida segue normalmente. A
              conferência ignora maiúsculas, acentos, pontuação e espaços
              extras, mas exige a grafia exata da palavra.
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Condições de vitória</Text>
            <Text style={styles.bodyText}>
              <Text style={styles.bold}>Civis vencem:</Text> quando todos os
              Gaiatos e Aluados são eliminados (e o último Aluado, se sair por
              último, erra seu palpite).
            </Text>
            <Text style={styles.bodyText}>
              <Text style={styles.bold}>Gaiatos vencem:</Text> quando não resta
              nenhum Aluado vivo e resta no máximo 1 Civil vivo na roda.
            </Text>
            <Text style={styles.bodyText}>
              <Text style={styles.bold}>Aluados vencem:</Text> quando qualquer
              Aluado acerta o Palpite do Aluado, ou quando não resta nenhum
              Gaiato vivo e resta no máximo 1 Civil vivo.
            </Text>
            <Text style={styles.bodyText}>
              <Text style={styles.bold}>Duelo final 1 Gaiato × 1 Aluado:</Text>{' '}
              sem nenhum Civil vivo, o Aluado recebe automaticamente um Palpite
              do Aluado final pela palavra dos Civis — se acertar, os Aluados
              vencem; se errar, os Gaiatos vencem.
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Placar da Sessão</Text>
            <Text style={styles.bodyText}>
              Os pontos acumulam ao longo da Sessão conforme o papel vencedor de
              cada Partida:
            </Text>

            <View style={styles.scoreRow}>
              <View style={styles.scoreInfo}>
                <Text style={styles.scoreLabel}>Vitória dos Civis</Text>
                <Text style={styles.scoreDetail}>
                  Todos os Civis da Partida (vivos ou eliminados)
                </Text>
              </View>
              <Text style={styles.scoreValue}>+{CIVIL_WIN_POINTS} pts</Text>
            </View>

            <View style={styles.scoreRow}>
              <View style={styles.scoreInfo}>
                <Text style={styles.scoreLabel}>Vitória dos Gaiatos</Text>
                <Text style={styles.scoreDetail}>
                  Todos os Gaiatos da Partida (vivos ou eliminados)
                </Text>
              </View>
              <Text style={styles.scoreValue}>+{GAIATO_WIN_POINTS} pts</Text>
            </View>

            <View style={styles.scoreRow}>
              <View style={styles.scoreInfo}>
                <Text style={styles.scoreLabel}>
                  Vitória dos Aluados (sobrevivência)
                </Text>
                <Text style={styles.scoreDetail}>
                  Todos os Aluados da Partida (vivos ou eliminados)
                </Text>
              </View>
              <Text style={styles.scoreValue}>+{ALUADO_WIN_POINTS} pts</Text>
            </View>

            <View style={[styles.scoreRow, styles.scoreRowLast]}>
              <View style={styles.scoreInfo}>
                <Text style={styles.scoreLabel}>
                  Vitória por Palpite do Aluado
                </Text>
                <Text style={styles.scoreDetail}>
                  Apenas o Aluado que acertou
                </Text>
              </View>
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
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  headerTitle: {
    fontSize: theme.fontSize.title,
    fontWeight: '800',
    color: theme.colors.text,
  },
  closeButton: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surfaceMuted,
  },
  closeButtonText: {
    fontSize: theme.fontSize.caption,
    fontWeight: '700',
    color: theme.colors.text,
  },
  content: {
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
    paddingBottom: theme.spacing.xl,
  },
  intro: {
    fontSize: theme.fontSize.body,
    color: theme.colors.textSecondary,
    lineHeight: 24,
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  sectionTitle: {
    fontSize: theme.fontSize.subtitle,
    fontWeight: '800',
    color: theme.colors.text,
  },
  roleBlock: {
    gap: theme.spacing.xs,
  },
  roleBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
    borderRadius: theme.radius.pill,
  },
  roleBadgeText: {
    fontSize: theme.fontSize.caption,
    fontWeight: '800',
  },
  civilBadge: {
    backgroundColor: theme.colors.civilBadgeBg,
  },
  civilBadgeText: {
    color: theme.colors.civilBadgeText,
  },
  gaiatoBadge: {
    backgroundColor: theme.colors.gaiatoBadgeBg,
  },
  gaiatoBadgeText: {
    color: theme.colors.gaiatoBadgeText,
  },
  aluadoBadge: {
    backgroundColor: theme.colors.aluadoBadgeBg,
  },
  aluadoBadgeText: {
    color: theme.colors.aluadoBadgeText,
  },
  bodyText: {
    fontSize: theme.fontSize.body,
    color: theme.colors.text,
    lineHeight: 24,
  },
  bold: {
    fontWeight: '800',
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.surfaceMuted,
  },
  scoreRowLast: {
    borderBottomWidth: 0,
  },
  scoreInfo: {
    flex: 1,
    gap: 2,
  },
  scoreLabel: {
    fontSize: theme.fontSize.body,
    fontWeight: '700',
    color: theme.colors.text,
  },
  scoreDetail: {
    fontSize: theme.fontSize.caption,
    color: theme.colors.textSecondary,
  },
  scoreValue: {
    fontSize: theme.fontSize.subtitle,
    fontWeight: '800',
    color: theme.colors.primary,
  },
  buttonPressed: {
    opacity: 0.85,
  },
});
