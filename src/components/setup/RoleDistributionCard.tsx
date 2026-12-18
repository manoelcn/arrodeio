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
  readonly hint: string;
  readonly value: number;
  readonly canIncrement: boolean;
  readonly onDecrement: () => void;
  readonly onIncrement: () => void;
}

function RoleStepperRow({
  label,
  hint,
  value,
  canIncrement,
  onDecrement,
  onIncrement,
}: RoleStepperRowProps) {
  const canDecrement = value > 0;
  return (
    <View style={styles.roleRow}>
      <View style={styles.roleInfo}>
        <Text style={styles.roleName}>{label}</Text>
        <Text style={styles.roleHint}>{hint}</Text>
      </View>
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
          <Text style={styles.stepperButtonText}>−</Text>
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
  return (
    <View style={styles.card}>
      <Text style={styles.title}>
        Papéis da partida ({playerCount} jogadores)
      </Text>

      <View style={styles.roleRow}>
        <View style={styles.roleInfo}>
          <Text style={styles.roleName}>Civis</Text>
          <Text style={styles.roleHint}>Calculado automaticamente</Text>
        </View>
        <Text
          style={styles.civilCountValue}
          accessibilityLabel={`Quantidade de Civis: ${civilCount}`}
        >
          {civilCount}
        </Text>
      </View>

      <RoleStepperRow
        label="Desenrolados"
        hint="Palavra parecida"
        value={roleCounts.desenrolados}
        canIncrement={civilCount > 0}
        onDecrement={() => onAdjustRole('desenrolados', -1)}
        onIncrement={() => onAdjustRole('desenrolados', 1)}
      />

      <RoleStepperRow
        label="Aluados"
        hint="Sem palavra"
        value={roleCounts.aluados}
        canIncrement={civilCount > 0}
        onDecrement={() => onAdjustRole('aluados', -1)}
        onIncrement={() => onAdjustRole('aluados', 1)}
      />

      {!roleValidation.valid ? (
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
    backgroundColor: theme.colors.accentBg,
    borderColor: theme.colors.accentBorder,
    borderWidth: 1.5,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  title: {
    fontSize: theme.fontSize.body,
    fontWeight: '800',
    color: theme.colors.text,
  },
  roleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: theme.spacing.sm,
    paddingTop: theme.spacing.xs,
    borderTopWidth: 1,
    borderTopColor: theme.colors.accentBorder,
  },
  roleInfo: {
    flex: 1,
    flexShrink: 1,
  },
  roleName: {
    fontSize: theme.fontSize.body,
    fontWeight: '700',
    color: theme.colors.text,
  },
  roleHint: {
    fontSize: theme.fontSize.caption,
    color: theme.colors.textSecondary,
  },
  civilCountValue: {
    fontSize: theme.fontSize.subtitle,
    fontWeight: '800',
    color: theme.colors.civilBadgeText,
    minWidth: 44,
    textAlign: 'center',
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  stepperButton: {
    width: 44,
    height: 44,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepperButtonText: {
    fontSize: 22,
    fontWeight: '800',
    color: theme.colors.text,
  },
  stepperValue: {
    fontSize: theme.fontSize.subtitle,
    fontWeight: '800',
    color: theme.colors.text,
    minWidth: 28,
    textAlign: 'center',
  },
  buttonPressed: {
    opacity: 0.85,
  },
  buttonDisabled: {
    opacity: 0.45,
  },
});
