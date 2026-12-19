import React from 'react';
import {
  Modal,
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
import { CompactButton } from './CompactButton';
import { PixelSprite } from './PixelSprite';
import { PrimaryButton } from './PrimaryButton';
import { RoleBadge } from './RoleBadge';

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
          <CompactButton label="Fechar" onPress={onClose} tone="neutral" />
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.intro}>
            Arrodeio é um jogo presencial de palavras e dedução jogado em roda
            com um único celular passando de mão em mão.
          </Text>

          <View style={styles.card}>
            <Text style={[styles.sectionTag, { color: theme.colors.primary }]}>
              01 • OS 3 PAPÉIS
            </Text>
            <Text style={styles.sectionTitle}>Papéis e facções</Text>

            <View style={[styles.roleBlock, styles.civilBlock]}>
              <View style={styles.roleHeader}>
                <View style={styles.spriteThumb}>
                  <PixelSprite name="civil" size={48} />
                </View>
                <View style={styles.roleMeta}>
                  <RoleBadge role="civil" size="sm" />
                </View>
              </View>
              <Text style={styles.bodyText}>
                Recebe a palavra principal da Partida, igual para todos os
                Civis, sem saber qual é o seu papel.
              </Text>
            </View>

            <View style={[styles.roleBlock, styles.desenroladoBlock]}>
              <View style={styles.roleHeader}>
                <View style={styles.spriteThumb}>
                  <PixelSprite name="desenrolado" size={48} />
                </View>
                <View style={styles.roleMeta}>
                  <RoleBadge role="desenrolado" size="sm" />
                </View>
              </View>
              <Text style={styles.bodyText}>
                Recebe uma palavra parecida com a dos Civis, sem saber qual é o
                seu papel. Forma uma facção independente e nunca vence junto com
                Aluados.
              </Text>
            </View>

            <View style={[styles.roleBlock, styles.aluadoBlock]}>
              <View style={styles.roleHeader}>
                <View style={[styles.spriteThumb, styles.spriteThumbNight]}>
                  <PixelSprite name="aluado" size={48} />
                </View>
                <View style={styles.roleMeta}>
                  <RoleBadge role="aluado" size="sm" />
                </View>
              </View>
              <Text style={styles.bodyText}>
                Não recebe palavra e sabe que é o Aluado desde o início. Forma
                uma facção independente e nunca vence junto com Desenrolados.
              </Text>
            </View>
          </View>

          <View style={styles.card}>
            <Text style={[styles.sectionTag, { color: theme.colors.mandacaru }]}>
              02 • RODADAS
            </Text>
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
            <Text style={[styles.sectionTag, { color: theme.colors.primary }]}>
              03 • VOTAÇÃO
            </Text>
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
            <Text style={[styles.sectionTag, { color: theme.colors.aluado }]}>
              04 • PALPITE
            </Text>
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
            <Text style={[styles.sectionTag, { color: theme.colors.mandacaru }]}>
              05 • VITÓRIA
            </Text>
            <Text style={styles.sectionTitle}>Condições de vitória</Text>
            <Text style={styles.bodyText}>
              <Text style={styles.bold}>Civis vencem:</Text> quando todos os
              Desenrolados e Aluados são eliminados (e o último Aluado, se sair
              por último, erra seu palpite).
            </Text>
            <Text style={styles.bodyText}>
              <Text style={styles.bold}>Desenrolados vencem:</Text> quando não
              resta nenhum Aluado vivo e resta no máximo 1 Civil vivo na roda.
            </Text>
            <Text style={styles.bodyText}>
              <Text style={styles.bold}>Aluados vencem:</Text> quando qualquer
              Aluado acerta o Palpite do Aluado, ou quando não resta nenhum
              Desenrolado vivo e resta no máximo 1 Civil vivo.
            </Text>
            <Text style={styles.bodyText}>
              <Text style={styles.bold}>
                Duelo final 1 Desenrolado × 1 Aluado:
              </Text>{' '}
              sem nenhum Civil vivo, o Aluado recebe automaticamente um Palpite
              do Aluado final pela palavra dos Civis — se acertar, os Aluados
              vencem; se errar, os Desenrolados vencem.
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={[styles.sectionTag, { color: theme.colors.primary }]}>
              06 • PLACAR
            </Text>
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
                <Text style={styles.scoreLabel}>Vitória dos Desenrolados</Text>
                <Text style={styles.scoreDetail}>
                  Todos os Desenrolados da Partida (vivos ou eliminados)
                </Text>
              </View>
              <Text style={styles.scoreValue}>
                +{DESENROLADO_WIN_POINTS} pts
              </Text>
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
    borderBottomWidth: 3,
    borderBottomColor: theme.colors.ink,
    backgroundColor: theme.colors.sol,
  },
  headerTitle: {
    fontFamily: theme.fonts.pixelBold,
    fontSize: theme.fontSize.subtitle,
    color: theme.colors.ink,
    letterSpacing: 0.4,
  },
  content: {
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
    paddingBottom: theme.spacing.xl,
  },
  intro: {
    fontFamily: theme.fonts.sansMedium,
    fontSize: theme.fontSize.body,
    color: theme.colors.textSecondary,
    lineHeight: 24,
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    ...theme.cardFrame,
    padding: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  sectionTag: {
    fontFamily: theme.fonts.pixelBold,
    fontSize: theme.fontSize.micro,
    letterSpacing: 0.6,
  },
  sectionTitle: {
    fontFamily: theme.fonts.displayBold,
    fontSize: theme.fontSize.subtitle,
    color: theme.colors.text,
  },
  roleBlock: {
    gap: theme.spacing.xs,
    padding: theme.spacing.sm,
    borderRadius: theme.radius.sm,
    borderWidth: 2,
    borderColor: theme.colors.ink,
  },
  civilBlock: {
    backgroundColor: theme.colors.mandacaruSoft,
  },
  desenroladoBlock: {
    backgroundColor: theme.colors.desenroladoSoft,
  },
  aluadoBlock: {
    backgroundColor: theme.colors.aluadoSoft,
  },
  roleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  spriteThumb: {
    width: 56,
    height: 56,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.background,
    borderWidth: 2,
    borderColor: theme.colors.ink,
    justifyContent: 'center',
    alignItems: 'center',
  },
  spriteThumbNight: {
    backgroundColor: theme.colors.night,
  },
  roleMeta: {
    justifyContent: 'center',
  },
  bodyText: {
    fontFamily: theme.fonts.sans,
    fontSize: theme.fontSize.body,
    color: theme.colors.text,
    lineHeight: 23,
  },
  bold: {
    fontFamily: theme.fonts.sansExtraBold,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderBottomWidth: 1.5,
    borderBottomColor: theme.colors.borderSubtle,
  },
  scoreRowLast: {
    borderBottomWidth: 0,
  },
  scoreInfo: {
    flex: 1,
    gap: 2,
  },
  scoreLabel: {
    fontFamily: theme.fonts.sansBold,
    fontSize: theme.fontSize.body,
    color: theme.colors.text,
  },
  scoreDetail: {
    fontFamily: theme.fonts.sansMedium,
    fontSize: theme.fontSize.caption,
    color: theme.colors.textSecondary,
  },
  scoreValue: {
    fontFamily: theme.fonts.pixelBold,
    fontSize: theme.fontSize.caption,
    color: theme.colors.primary,
  },
});
