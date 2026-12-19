import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { WordPairDeckFilter } from '../../game/types';
import { theme } from '../../theme/theme';

interface WordPairDeckCardProps {
  readonly deckFilter: WordPairDeckFilter;
  readonly defaultPairsCount: number;
  readonly customPairsCount: number;
  readonly onChangeDeckFilter: (filter: WordPairDeckFilter) => void;
}

export function WordPairDeckCard({
  deckFilter,
  defaultPairsCount,
  customPairsCount,
  onChangeDeckFilter,
}: WordPairDeckCardProps) {
  const noCustom = customPairsCount === 0;
  const totalPairsCount = defaultPairsCount + customPairsCount;
  const isAllSelected = deckFilter === 'all';
  const isCustomSelected = deckFilter === 'custom';

  return (
    <View style={styles.section}>
      <Text style={styles.sectionLabel}>BARALHO DE PALAVRAS</Text>

      <View style={styles.optionsRow}>
        <View style={styles.optionShadowWrapper}>
          {isAllSelected ? <View style={styles.optionShadow} /> : null}
          <Pressable
            style={({ pressed }) => [
              styles.option,
              isAllSelected && styles.optionSelected,
              pressed && styles.buttonPressed,
            ]}
            onPress={() => onChangeDeckFilter('all')}
            accessibilityRole="radio"
            accessibilityState={{ selected: isAllSelected }}
          >
            <Text
              style={[
                styles.optionTitle,
                isAllSelected && styles.optionTitleSelected,
              ]}
            >
              Todos ({totalPairsCount})
            </Text>
          </Pressable>
        </View>

        <View style={styles.optionShadowWrapper}>
          {isCustomSelected && !noCustom ? (
            <View style={styles.optionShadow} />
          ) : null}
          <Pressable
            style={({ pressed }) => [
              styles.option,
              isCustomSelected && !noCustom && styles.optionSelected,
              noCustom && styles.buttonDisabled,
              pressed && !noCustom && styles.buttonPressed,
            ]}
            onPress={() => onChangeDeckFilter('custom')}
            disabled={noCustom}
            accessibilityRole="radio"
            accessibilityState={{
              selected: isCustomSelected,
              disabled: noCustom,
            }}
          >
            <Text
              style={[
                styles.optionTitle,
                isCustomSelected && !noCustom && styles.optionTitleSelected,
              ]}
            >
              Só Meus Pares ({customPairsCount})
            </Text>
          </Pressable>
        </View>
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
  section: {
    gap: 8,
  },
  sectionLabel: {
    fontFamily: theme.fonts.pixel,
    fontSize: 10.5,
    color: 'rgba(31, 22, 41, 0.7)',
    letterSpacing: 0.3,
  },
  optionsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  optionShadowWrapper: {
    flex: 1,
    position: 'relative',
    paddingRight: 2,
    paddingBottom: 2,
  },
  optionShadow: {
    position: 'absolute',
    top: 2,
    left: 2,
    right: 0,
    bottom: 0,
    borderRadius: 12,
    backgroundColor: theme.colors.ink,
  },
  option: {
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: theme.colors.ink,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionSelected: {
    backgroundColor: theme.colors.sol,
  },
  optionTitle: {
    fontFamily: theme.fonts.sansBold,
    fontSize: 12,
    color: 'rgba(31, 22, 41, 0.7)',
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
    backgroundColor: theme.colors.surfaceMuted,
  },
});
