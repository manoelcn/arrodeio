import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { WordPairDeckFilter } from '../../game/types';
import { theme } from '../../theme/theme';
import { CompactButton } from '../CompactButton';

function formatAvailableCount(count: number): string {
  return count === 1 ? '1 disponível' : `${count} disponíveis`;
}

interface WordPairDeckCardProps {
  readonly deckFilter: WordPairDeckFilter;
  readonly defaultPairsCount: number;
  readonly customPairsCount: number;
  readonly onChangeDeckFilter: (filter: WordPairDeckFilter) => void;
  readonly onOpenWordPairs: () => void;
}

export function WordPairDeckCard({
  deckFilter,
  defaultPairsCount,
  customPairsCount,
  onChangeDeckFilter,
  onOpenWordPairs,
}: WordPairDeckCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Pares de Palavras</Text>
        <CompactButton label="Gerenciar palavras" onPress={onOpenWordPairs} />
      </View>

      <View style={styles.optionsRow}>
        <Pressable
          style={({ pressed }) => [
            styles.option,
            deckFilter === 'all' && styles.optionSelected,
            pressed && styles.buttonPressed,
          ]}
          onPress={() => onChangeDeckFilter('all')}
          accessibilityRole="radio"
          accessibilityState={{ selected: deckFilter === 'all' }}
        >
          <Text
            style={[
              styles.optionTitle,
              deckFilter === 'all' && styles.optionTitleSelected,
            ]}
          >
            Todos os pares
          </Text>
          <Text style={styles.optionCount}>
            {formatAvailableCount(defaultPairsCount + customPairsCount)}
          </Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.option,
            deckFilter === 'custom' && styles.optionSelected,
            customPairsCount === 0 && styles.buttonDisabled,
            pressed && customPairsCount > 0 && styles.buttonPressed,
          ]}
          onPress={() => onChangeDeckFilter('custom')}
          disabled={customPairsCount === 0}
          accessibilityRole="radio"
          accessibilityState={{
            selected: deckFilter === 'custom',
            disabled: customPairsCount === 0,
          }}
        >
          <Text
            style={[
              styles.optionTitle,
              deckFilter === 'custom' && styles.optionTitleSelected,
            ]}
          >
            Só Meus Pares
          </Text>
          <Text style={styles.optionCount}>
            {formatAvailableCount(customPairsCount)}
          </Text>
        </Pressable>
      </View>

      {customPairsCount === 0 ? (
        <Text style={styles.emptyNotice}>
          Cadastre pelo menos 1 par em Meus Pares para jogar só com seus pares.
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderWidth: 1.5,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  title: {
    fontSize: theme.fontSize.body,
    fontWeight: '800',
    color: theme.colors.text,
  },
  optionsRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  option: {
    flex: 1,
    padding: theme.spacing.sm,
    borderRadius: theme.radius.sm,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.background,
    gap: 2,
  },
  optionSelected: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.accentBg,
  },
  optionTitle: {
    fontSize: theme.fontSize.body,
    fontWeight: '700',
    color: theme.colors.text,
  },
  optionTitleSelected: {
    color: theme.colors.primary,
  },
  optionCount: {
    fontSize: theme.fontSize.caption,
    color: theme.colors.textSecondary,
  },
  emptyNotice: {
    fontSize: theme.fontSize.caption,
    color: theme.colors.textSecondary,
  },
  buttonPressed: {
    opacity: 0.85,
  },
  buttonDisabled: {
    opacity: 0.45,
  },
});
