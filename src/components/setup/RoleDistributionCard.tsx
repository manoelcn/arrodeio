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
  readonly accentColor: string;
  readonly value: number;
  readonly canIncrement: boolean;
  readonly onDecrement: () => void;
  readonly onIncrement: () => void;
}

function RoleStepperRow({
  label,
  hint,
  accentColor,
  value,
  canIncrement,
  onDecrement,
  onIncrement,
}: RoleStepperRowProps) {
  const canDecrement = value > 0;
  return (
    <View style={styles.roleRow}>
      <View style={styles.roleInfo}>
        <Text style={[styles.roleName, { color: accentColor }]}>{label}</Text>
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
      <View style={styles.headerRow}>
        <Text style={styles.title}>
          Papéis da partida ({playerCount} jogadores)
        </Text>
      </View>

      <View style={styles.roleRow}>
        <View style={styles.roleInfo}>
          <Text style={[styles.roleName, { color: theme.colors.mandacaru }]}>
            Civis
          </Text>
          <Text style={styles.roleHint}>Calculado automaticamente</Text>
        </View>
        <View style={styles.civilCountPill}>
          <Text
            style={styles.civilCountValue}
            accessibilityLabel={`Quantidade de Civis: ${civilCount}`}
          >
            {civilCount}
          </Text>
        </View>
      </View>

      <RoleStepperRow
        label="Desenrolados"
        hint="Palavra parecida"
        accentColor={theme.colors.desenrolado}
        value={roleCounts.desenrolados}
        canIncrement={civilCount > 0}
        onDecrement={() => onAdjustRole('desenrolados', -1)}
        onIncrement={() => onAdjustRole('desenrolados', 1)}
      />

      <RoleStepperRow
        label="Aluados"
        hint="Sem palavra"
        accentColor={theme.colors.aluado}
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
    backgroundColor: theme.colors.surface,
    ...theme.cardFrame,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontFamily: theme.fonts.displayBold,
    fontSize: theme.fontSize.subtitle,
    color: theme.colors.text,
  },
  roleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: theme.spacing.sm,
    paddingTop: theme.spacing.xs,
    borderTopWidth: 1.5,
    borderTopColor: theme.colors.borderSubtle,
  },
  roleInfo: {
    flex: 1,
    flexShrink: 1,
  },
  roleName: {
    fontFamily: theme.fonts.sansExtraBold,
    fontSize: theme.fontSize.body,
  },
  roleHint: {
    fontFamily: theme.fonts.sansMedium,
    fontSize: theme.fontSize.caption,
    color: theme.colors.textSecondary,
  },
  civilCountPill: {
    minWidth: 44,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.mandacaruSoft,
    borderWidth: 2,
    borderColor: theme.colors.mandacaru,
    alignItems: 'center',
  },
  civilCountValue: {
    fontFamily: theme.fonts.pixelBold,
    fontSize: theme.fontSize.body,
    color: theme.colors.mandacaru,
    textAlign: 'center',
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  stepperButton: {
    width: 42,
    height: 42,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.background,
    borderColor: theme.colors.ink,
    borderWidth: 2,
    borderBottomWidth: 3.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepperButtonText: {
    fontFamily: theme.fonts.pixelBold,
    fontSize: 18,
    color: theme.colors.ink,
  },
  stepperValue: {
    fontFamily: theme.fonts.pixelBold,
    fontSize: theme.fontSize.body,
    color: theme.colors.text,
    minWidth: 26,
    textAlign: 'center',
  },
  buttonPressed: {
    borderBottomWidth: 2,
    transform: [{ translateY: 1.5 }],
  },
  buttonDisabled: {
    opacity: 0.4,
  },
});
