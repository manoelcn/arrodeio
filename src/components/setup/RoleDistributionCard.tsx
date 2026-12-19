import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ROLE_DISTRIBUTION_ERROR_TEXT } from '../../game/labels';
import type {
  RoleCounts,
  RoleDistributionValidationResult,
} from '../../game/types';
import { theme } from '../../theme/theme';
import { ErrorBanner } from '../ErrorBanner';

interface RoleStepperRowProps {
  readonly label: string;
  readonly accentColor: string;
  readonly value: number;
  readonly canIncrement: boolean;
  readonly withDivider?: boolean;
  readonly onDecrement: () => void;
  readonly onIncrement: () => void;
}

function RoleStepperRow({
  label,
  accentColor,
  value,
  canIncrement,
  withDivider = false,
  onDecrement,
  onIncrement,
}: RoleStepperRowProps) {
  const canDecrement = value > 0;
  return (
    <View style={[styles.roleRow, withDivider && styles.roleRowDivider]}>
      <Text style={[styles.roleName, { color: accentColor }]}>{label}</Text>
      <View style={styles.stepper}>
        <Pressable
          style={({ pressed }) => [
            styles.stepperButton,
            !canDecrement && styles.buttonDisabled,
            pressed && canDecrement && styles.buttonPressed,
          ]}
          onPress={onDecrement}
          disabled={!canDecrement}
          accessibilityRole="button"
          accessibilityLabel={`Diminuir ${label}`}
        >
          <Text style={styles.stepperButtonText}>-</Text>
        </Pressable>
        <Text
          style={styles.stepperValue}
          accessibilityLabel={`Quantidade de ${label}: ${value}`}
        >
          {value}
        </Text>
        <Pressable
          style={({ pressed }) => [
            styles.stepperButton,
            !canIncrement && styles.buttonDisabled,
            pressed && canIncrement && styles.buttonPressed,
          ]}
          onPress={onIncrement}
          disabled={!canIncrement}
          accessibilityRole="button"
          accessibilityLabel={`Aumentar ${label}`}
        >
          <Text style={styles.stepperButtonText}>+</Text>
        </Pressable>
      </View>
    </View>
  );
}

interface RoleDistributionCardProps {
  readonly playerCount: number;
  readonly roleCounts: RoleCounts;
  readonly civilCount: number;
  readonly roleValidation: RoleDistributionValidationResult;
  readonly onAdjustRole: (role: 'desenrolados' | 'aluados', delta: -1 | 1) => void;
}

export function RoleDistributionCard({
  playerCount,
  roleCounts,
  civilCount,
  roleValidation,
  onAdjustRole,
}: RoleDistributionCardProps) {
  const safeCivilCount = Math.max(0, civilCount);

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Papéis da Partida</Text>
        <View style={styles.civilPill}>
          <Text
            style={styles.civilPillText}
            accessibilityLabel={`Quantidade de Civis: ${safeCivilCount}`}
          >
            {safeCivilCount} CIVIS
          </Text>
        </View>
      </View>

      <RoleStepperRow
        label="Desenrolados"
        accentColor={theme.colors.desenrolado}
        value={roleCounts.desenrolados}
        canIncrement={playerCount > 0 && civilCount > 0}
        onDecrement={() => onAdjustRole('desenrolados', -1)}
        onIncrement={() => onAdjustRole('desenrolados', 1)}
      />

      <RoleStepperRow
        label="Aluados"
        accentColor={theme.colors.aluado}
        value={roleCounts.aluados}
        canIncrement={playerCount > 0 && civilCount > 0}
        withDivider
        onDecrement={() => onAdjustRole('aluados', -1)}
        onIncrement={() => onAdjustRole('aluados', 1)}
      />

      {playerCount >= 3 && !roleValidation.valid ? (
        <ErrorBanner
          message={ROLE_DISTRIBUTION_ERROR_TEXT[roleValidation.error]}
          compact
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface,
    borderWidth: 2,
    borderColor: theme.colors.ink,
    borderRadius: theme.radius.md,
    padding: 14,
    gap: 10,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.sm,
  },
  title: {
    fontFamily: theme.fonts.displayBold,
    fontSize: 16,
    color: theme.colors.ink,
  },
  civilPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: theme.colors.mandacaruSoft,
  },
  civilPillText: {
    fontFamily: theme.fonts.pixelBold,
    fontSize: 10,
    color: theme.colors.mandacaru,
  },
  roleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  roleRowDivider: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(31, 22, 41, 0.1)',
    paddingTop: 10,
  },
  roleName: {
    fontFamily: theme.fonts.sansBold,
    fontSize: 14,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  stepperButton: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: theme.colors.background,
    borderColor: theme.colors.ink,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepperButtonText: {
    fontFamily: theme.fonts.pixelBold,
    fontSize: 13,
    color: theme.colors.ink,
  },
  stepperValue: {
    fontFamily: theme.fonts.pixelBold,
    fontSize: 14,
    color: theme.colors.ink,
    minWidth: 20,
    textAlign: 'center',
  },
  buttonPressed: {
    backgroundColor: theme.colors.surfaceMuted,
  },
  buttonDisabled: {
    opacity: 0.4,
  },
});
