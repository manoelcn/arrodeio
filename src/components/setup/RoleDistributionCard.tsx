import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ROLE_DISTRIBUTION_ERROR_TEXT } from '../../game/labels';
import type {
  RoleCounts,
  RoleDistributionValidationResult,
} from '../../game/types';
import { theme } from '../../theme/theme';
import { CordelCard } from '../CordelCard';
import { ErrorBanner } from '../ErrorBanner';
import { TactilePressable } from '../TactilePressable';

interface RoleStepperRowProps {
  readonly label: string;
  readonly dotColor: string;
  readonly value: number;
  readonly canIncrement: boolean;
  readonly onDecrement: () => void;
  readonly onIncrement: () => void;
}

function RoleStepperRow({
  label,
  dotColor,
  value,
  canIncrement,
  onDecrement,
  onIncrement,
}: RoleStepperRowProps) {
  const canDecrement = value > 0;
  return (
    <View style={styles.roleRow}>
      <View style={styles.roleLabelGroup}>
        <View style={[styles.roleDot, { backgroundColor: dotColor }]} />
        <Text style={styles.roleName}>{label}</Text>
      </View>
      <View style={styles.stepper}>
        <TactilePressable
          style={[styles.stepperButton, !canDecrement && styles.buttonDisabled]}
          pressedStyle={styles.buttonPressed}
          pressTranslateY={1.5}
          pressScale={0.92}
          onPress={onDecrement}
          disabled={!canDecrement}
          accessibilityRole="button"
          accessibilityLabel={`Diminuir ${label}`}
        >
          <Text style={styles.stepperButtonText}>−</Text>
        </TactilePressable>
        <Text
          style={styles.stepperValue}
          accessibilityLabel={`Quantidade de ${label}: ${value}`}
        >
          {value}
        </Text>
        <TactilePressable
          style={[styles.stepperButton, !canIncrement && styles.buttonDisabled]}
          pressedStyle={styles.buttonPressed}
          pressTranslateY={1.5}
          pressScale={0.92}
          onPress={onIncrement}
          disabled={!canIncrement}
          accessibilityRole="button"
          accessibilityLabel={`Aumentar ${label}`}
        >
          <Text style={styles.stepperButtonText}>+</Text>
        </TactilePressable>
      </View>
    </View>
  );
}

interface RoleDistributionCardProps {
  readonly playerCount: number;
  readonly roleCounts: RoleCounts;
  readonly civilCount: number;
  readonly roleValidation: RoleDistributionValidationResult;
  readonly allowAluadoFirstRoundStart: boolean;
  readonly onAdjustRole: (role: 'desenrolados' | 'aluados', delta: -1 | 1) => void;
  readonly onToggleAllowAluadoFirstRoundStart: () => void;
}

export function RoleDistributionCard({
  playerCount,
  roleCounts,
  civilCount,
  roleValidation,
  allowAluadoFirstRoundStart,
  onAdjustRole,
  onToggleAllowAluadoFirstRoundStart,
}: RoleDistributionCardProps) {
  const safeCivilCount = Math.max(0, civilCount);

  return (
    <CordelCard size="sm" radius={16} contentStyle={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>DISTRIBUIÇÃO</Text>
        <View style={styles.civilPill}>
          <Text
            style={styles.civilPillText}
            accessibilityLabel={`Quantidade de Civis: ${safeCivilCount}`}
          >
            CIVIS: {safeCivilCount}
          </Text>
        </View>
      </View>

      <RoleStepperRow
        label="Desenrolados"
        dotColor={theme.colors.desenrolado}
        value={roleCounts.desenrolados}
        canIncrement={playerCount > 0 && civilCount > 0}
        onDecrement={() => onAdjustRole('desenrolados', -1)}
        onIncrement={() => onAdjustRole('desenrolados', 1)}
      />

      <RoleStepperRow
        label="Aluados"
        dotColor={theme.colors.aluado}
        value={roleCounts.aluados}
        canIncrement={playerCount > 0 && civilCount > 0}
        onDecrement={() => onAdjustRole('aluados', -1)}
        onIncrement={() => onAdjustRole('aluados', 1)}
      />

      <View style={styles.optionDivider} />

      <TactilePressable
        style={styles.optionRow}
        pressedStyle={styles.optionRowPressed}
        pressTranslateY={1}
        pressScale={0.99}
        onPress={onToggleAllowAluadoFirstRoundStart}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: allowAluadoFirstRoundStart }}
        accessibilityLabel="Aluado pode começar a 1ª rodada"
      >
        <View
          style={[
            styles.checkbox,
            allowAluadoFirstRoundStart && styles.checkboxChecked,
          ]}
        >
          {allowAluadoFirstRoundStart ? (
            <Text style={styles.checkboxMark}>✓</Text>
          ) : null}
        </View>
        <View style={styles.optionCopy}>
          <Text style={styles.optionTitle}>
            Aluado pode começar a 1ª rodada
          </Text>
          <Text style={styles.optionHint}>
            Quando ativo, o Aluado entra no sorteio de quem fala primeiro.
          </Text>
        </View>
      </TactilePressable>

      {playerCount >= 3 && !roleValidation.valid ? (
        <ErrorBanner
          message={ROLE_DISTRIBUTION_ERROR_TEXT[roleValidation.error]}
          compact
        />
      ) : null}
    </CordelCard>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 14,
    gap: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.sm,
  },
  title: {
    fontFamily: theme.fonts.pixel,
    fontSize: 10.5,
    color: theme.colors.ink,
    letterSpacing: 0.3,
  },
  civilPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: theme.colors.mandacaruSoft,
    borderWidth: 1.5,
    borderColor: theme.colors.mandacaru,
  },
  civilPillText: {
    fontFamily: theme.fonts.pixel,
    fontSize: 9.5,
    color: theme.colors.mandacaru,
  },
  roleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  roleLabelGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  roleDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: theme.colors.ink,
  },
  roleName: {
    fontFamily: theme.fonts.sansBold,
    fontSize: 13,
    color: theme.colors.ink,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  stepperButton: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: theme.colors.background,
    borderColor: theme.colors.ink,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepperButtonText: {
    fontFamily: theme.fonts.sansBold,
    fontSize: 15,
    lineHeight: 18,
    color: theme.colors.ink,
  },
  stepperValue: {
    fontFamily: theme.fonts.pixel,
    fontSize: 14,
    color: theme.colors.ink,
    minWidth: 18,
    textAlign: 'center',
  },
  buttonPressed: {
    backgroundColor: theme.colors.surfaceMuted,
  },
  buttonDisabled: {
    opacity: 0.4,
  },
  optionDivider: {
    height: 1.5,
    backgroundColor: 'rgba(31, 22, 41, 0.12)',
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    paddingVertical: 4,
    paddingHorizontal: 4,
    borderRadius: 10,
  },
  optionRowPressed: {
    backgroundColor: theme.colors.surfaceMuted,
  },
  checkbox: {
    width: 22,
    height: 22,
    marginTop: 1,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: theme.colors.ink,
    backgroundColor: theme.colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: theme.colors.aluado,
  },
  checkboxMark: {
    fontFamily: theme.fonts.sansExtraBold,
    fontSize: 13,
    lineHeight: 15,
    color: theme.colors.primaryText,
  },
  optionCopy: {
    flex: 1,
    gap: 2,
  },
  optionTitle: {
    fontFamily: theme.fonts.sansBold,
    fontSize: 13,
    color: theme.colors.ink,
  },
  optionHint: {
    fontFamily: theme.fonts.sansMedium,
    fontSize: 11.5,
    lineHeight: 16,
    color: theme.colors.textSecondary,
  },
});
