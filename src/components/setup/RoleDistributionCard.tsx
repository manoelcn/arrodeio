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
  const safeCivilCount = Math.max(0, civilCount);

  return (
    <View style={styles.cardShadowWrapper}>
      <View style={styles.cardShadow} />
      <View style={styles.card}>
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

        {playerCount >= 3 && !roleValidation.valid ? (
          <ErrorBanner
            message={ROLE_DISTRIBUTION_ERROR_TEXT[roleValidation.error]}
            compact
          />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  cardShadowWrapper: {
    position: 'relative',
    paddingRight: 3,
    paddingBottom: 3,
  },
  cardShadow: {
    position: 'absolute',
    top: 3,
    left: 3,
    right: 0,
    bottom: 0,
    borderRadius: 16,
    backgroundColor: theme.colors.ink,
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderWidth: 2,
    borderColor: theme.colors.ink,
    borderRadius: 16,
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
});
