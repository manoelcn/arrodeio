import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { WordPairDeckFilter } from '../../game/types';
import { theme } from '../../theme/theme';

interface WordPairDeckCardProps {
  readonly deckFilter: WordPairDeckFilter;
  readonly defaultPairsCount: number;
  readonly customPairsCount: number;
  readonly onChangeDeckFilter: (filter: WordPairDeckFilter) => void;
  readonly onOpenWordPairs: () => void;
}

export function WordPairDeckCard({
  deckFilter,
  customPairsCount,
  onChangeDeckFilter,
  onOpenWordPairs,
}: WordPairDeckCardProps) {
  const noCustom = customPairsCount === 0;

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Baralho de Palavras</Text>
        <Pressable
          onPress={onOpenWordPairs}
          accessibilityRole="button"
          style={styles.manageHit}
        >
          <Text style={styles.manageLink}>Gerenciar palavras</Text>
        </Pressable>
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
            Todos os Pares
          </Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.option,
            deckFilter === 'custom' && styles.optionSelected,
            noCustom && styles.buttonDisabled,
            pressed && !noCustom && styles.buttonPressed,
          ]}
          onPress={() => onChangeDeckFilter('custom')}
          disabled={noCustom}
          accessibilityRole="radio"
          accessibilityState={{
            selected: deckFilter === 'custom',
            disabled: noCustom,
          }}
        >
          <Text
            style={[
              styles.optionTitle,
              deckFilter === 'custom' && styles.optionTitleSelected,
            ]}
          >
            Só Meus Pares ({customPairsCount})
          </Text>
        </Pressable>
      </View>

      {noCustom ? (
        <Text style={styles.emptyNotice}>
          Cadastre pares em &quot;Palavras&quot; para jogar só com Meus Pares.
        </Text>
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
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  title: {
    fontFamily: theme.fonts.displayBold,
    fontSize: 16,
    color: theme.colors.ink,
  },
  manageHit: {
    paddingVertical: 2,
  },
  manageLink: {
    fontFamily: theme.fonts.sansBold,
    fontSize: 12,
    color: theme.colors.primary,
    textDecorationLine: 'underline',
  },
  optionsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  option: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: theme.radius.sm,
    borderWidth: 2,
    borderColor: 'rgba(31, 22, 41, 0.2)',
    backgroundColor: 'rgba(250, 243, 227, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionSelected: {
    borderColor: theme.colors.ink,
    backgroundColor: theme.colors.sol,
  },
  optionTitle: {
    fontFamily: theme.fonts.sansBold,
    fontSize: 13,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  optionTitleSelected: {
    color: theme.colors.ink,
  },
  emptyNotice: {
    fontFamily: theme.fonts.sansSemiBold,
    fontSize: 11,
    color: theme.colors.primary,
  },
  buttonPressed: {
    opacity: 0.85,
  },
  buttonDisabled: {
    opacity: 0.45,
    backgroundColor: theme.colors.background,
  },
});
