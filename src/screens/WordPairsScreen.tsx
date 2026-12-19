import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { CompactButton } from '../components/CompactButton';
import { ErrorBanner } from '../components/ErrorBanner';
import { PrimaryButton } from '../components/PrimaryButton';
import { SecondaryButton } from '../components/SecondaryButton';
import { WORD_PAIR_VALIDATION_ERROR_TEXT } from '../game/labels';
import type { WordPair, WordPairValidationError } from '../game/types';
import { theme } from '../theme/theme';

export type WordPairActionError = WordPairValidationError | 'not_found';

export type WordPairActionResult =
  | { readonly ok: true }
  | { readonly ok: false; readonly error: WordPairActionError };

const WORD_PAIR_ACTION_ERROR_TEXT: Record<WordPairActionError, string> = {
  ...WORD_PAIR_VALIDATION_ERROR_TEXT,
  not_found: 'Este par de palavras não foi encontrado.',
};

interface WordPairsScreenProps {
  readonly defaultPairs: readonly WordPair[];
  readonly customPairs: readonly WordPair[];
  readonly usedPairCount: number;
  readonly onAddPair: (
    words: readonly [string, string],
  ) => Promise<WordPairActionResult>;
  readonly onUpdatePair: (
    id: string,
    words: readonly [string, string],
  ) => Promise<WordPairActionResult>;
  readonly onDeletePair: (id: string) => Promise<void>;
  readonly onResetHistory: () => Promise<void>;
  readonly onBack: () => void;
}

export function WordPairsScreen({
  defaultPairs,
  customPairs,
  usedPairCount,
  onAddPair,
  onUpdatePair,
  onDeletePair,
  onResetHistory,
  onBack,
}: WordPairsScreenProps) {
  const [firstWord, setFirstWord] = useState('');
  const [secondWord, setSecondWord] = useState('');
  const [editingPairId, setEditingPairId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [historyMessage, setHistoryMessage] = useState<string | null>(null);

  const totalPairsCount = defaultPairs.length + customPairs.length;

  const clearForm = () => {
    setFirstWord('');
    setSecondWord('');
    setEditingPairId(null);
    setErrorMessage(null);
  };

  const handleSubmit = async () => {
    const result = editingPairId
      ? await onUpdatePair(editingPairId, [firstWord, secondWord])
      : await onAddPair([firstWord, secondWord]);

    if (!result.ok) {
      setErrorMessage(WORD_PAIR_ACTION_ERROR_TEXT[result.error]);
      return;
    }

    clearForm();
  };

  const handleStartEdit = (pair: WordPair) => {
    setEditingPairId(pair.id);
    setFirstWord(pair.words[0]);
    setSecondWord(pair.words[1]);
    setErrorMessage(null);
  };

  const handleDelete = async (id: string) => {
    await onDeletePair(id);
    if (editingPairId === id) {
      clearForm();
    }
  };

  const handleResetHistory = async () => {
    await onResetHistory();
    setHistoryMessage('Histórico reiniciado.');
  };

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.topRow}>
        <CompactButton label="← Voltar" onPress={onBack} tone="neutral" />
      </View>

      <View style={styles.header}>
        <Text style={styles.title}>Pares de Palavras</Text>
        <Text style={styles.subtitle}>
          Gerencie Meus Pares e consulte os Pares Padrão do jogo.
        </Text>
      </View>

      <View style={styles.historyCard}>
        <View style={styles.historyHeader}>
          <View style={styles.historyInfo}>
            <Text style={styles.sectionTitle}>Histórico de uso</Text>
            <Text style={styles.sectionHint}>
              {usedPairCount} de {totalPairsCount} pares já jogados sem repetição
            </Text>
          </View>
        </View>
        <SecondaryButton
          label="Reiniciar histórico"
          onPress={() => void handleResetHistory()}
        />
        {historyMessage ? (
          <Text style={styles.historyFeedback}>{historyMessage}</Text>
        ) : null}
      </View>

      <View style={styles.customSectionCard}>
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>
            Meus Pares ({customPairs.length})
          </Text>
          <View style={styles.editableBadge}>
            <Text style={styles.editableBadgeText}>Editável</Text>
          </View>
        </View>

        <View style={styles.form}>
          <Text style={styles.formTitle}>
            {editingPairId ? 'Editando par' : 'Novo par em Meus Pares'}
          </Text>
          <TextInput
            style={styles.input}
            value={firstWord}
            onChangeText={(value) => {
              setFirstWord(value);
              if (errorMessage) setErrorMessage(null);
            }}
            placeholder="Primeira palavra (ex.: Cuscuz)"
            placeholderTextColor={theme.colors.textSecondary}
            accessibilityLabel="Primeira palavra"
            autoCapitalize="sentences"
            returnKeyType="next"
          />
          <TextInput
            style={styles.input}
            value={secondWord}
            onChangeText={(value) => {
              setSecondWord(value);
              if (errorMessage) setErrorMessage(null);
            }}
            placeholder="Segunda palavra (ex.: Tapioca)"
            placeholderTextColor={theme.colors.textSecondary}
            accessibilityLabel="Segunda palavra"
            autoCapitalize="sentences"
            returnKeyType="done"
          />

          {errorMessage ? <ErrorBanner message={errorMessage} compact /> : null}

          <PrimaryButton
            label={editingPairId ? 'Salvar alterações' : 'Adicionar par'}
            onPress={() => void handleSubmit()}
          />

          {editingPairId ? (
            <Pressable
              style={({ pressed }) => [
                styles.cancelEditButton,
                pressed && styles.buttonPressed,
              ]}
              onPress={clearForm}
              accessibilityRole="button"
            >
              <Text style={styles.cancelEditButtonText}>Cancelar edição</Text>
            </Pressable>
          ) : null}
        </View>

        {customPairs.length === 0 ? (
          <Text style={styles.emptyText}>
            Você ainda não cadastrou nenhum par em Meus Pares.
          </Text>
        ) : (
          <View style={styles.pairList}>
            {customPairs.map((pair) => (
              <View key={pair.id} style={styles.customPairRow}>
                <Text style={styles.pairText}>
                  {pair.words[0]} • {pair.words[1]}
                </Text>
                <View style={styles.pairActions}>
                  <Pressable
                    style={({ pressed }) => [
                      styles.smallActionButton,
                      pressed && styles.buttonPressed,
                    ]}
                    onPress={() => handleStartEdit(pair)}
                    accessibilityRole="button"
                    accessibilityLabel={`Editar par ${pair.words[0]} e ${pair.words[1]}`}
                  >
                    <Text style={styles.editActionText}>Editar</Text>
                  </Pressable>
                  <Pressable
                    style={({ pressed }) => [
                      styles.smallActionButton,
                      styles.deleteSmallButton,
                      pressed && styles.buttonPressed,
                    ]}
                    onPress={() => void handleDelete(pair.id)}
                    accessibilityRole="button"
                    accessibilityLabel={`Excluir par ${pair.words[0]} e ${pair.words[1]}`}
                  >
                    <Text style={styles.deleteActionText}>Excluir</Text>
                  </Pressable>
                </View>
              </View>
            ))}
          </View>
        )}
      </View>

      <View style={styles.defaultSectionCard}>
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>
            Pares Padrão ({defaultPairs.length})
          </Text>
          <View style={styles.readOnlyBadge}>
            <Text style={styles.readOnlyBadgeText}>Somente leitura</Text>
          </View>
        </View>
        <Text style={styles.sectionHint}>
          Conjunto curado de Pares Padrão embutido no aplicativo para jogar a qualquer hora.
        </Text>

        <View style={styles.pairList}>
          {defaultPairs.map((pair) => (
            <View key={pair.id} style={styles.defaultPairRow}>
              <Text style={styles.pairText}>
                {pair.words[0]} • {pair.words[1]}
              </Text>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
    backgroundColor: theme.colors.background,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  header: {
    gap: theme.spacing.xs,
  },
  title: {
    fontFamily: theme.fonts.pixelBold,
    fontSize: 22,
    color: theme.colors.ink,
  },
  subtitle: {
    fontFamily: theme.fonts.sansMedium,
    fontSize: theme.fontSize.body,
    color: theme.colors.textSecondary,
  },
  historyCard: {
    backgroundColor: theme.colors.surface,
    ...theme.cardFrame,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  historyInfo: {
    flex: 1,
    gap: 2,
  },
  historyFeedback: {
    fontFamily: theme.fonts.sansExtraBold,
    fontSize: theme.fontSize.caption,
    color: theme.colors.mandacaru,
  },
  customSectionCard: {
    backgroundColor: theme.colors.surface,
    ...theme.cardFrame,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    gap: theme.spacing.md,
  },
  defaultSectionCard: {
    backgroundColor: theme.colors.surfaceMuted,
    ...theme.cardFrame,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  sectionTitle: {
    fontFamily: theme.fonts.displayBold,
    fontSize: theme.fontSize.subtitle,
    color: theme.colors.ink,
  },
  sectionHint: {
    fontFamily: theme.fonts.sansMedium,
    fontSize: theme.fontSize.caption,
    color: theme.colors.textSecondary,
  },
  editableBadge: {
    backgroundColor: theme.colors.mandacaru,
    borderWidth: 1.5,
    borderColor: theme.colors.ink,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
    borderRadius: theme.radius.sm,
  },
  editableBadgeText: {
    fontFamily: theme.fonts.pixelBold,
    fontSize: 10,
    color: theme.colors.primaryText,
  },
  readOnlyBadge: {
    backgroundColor: theme.colors.solSoft,
    borderColor: theme.colors.ink,
    borderWidth: 1.5,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
    borderRadius: theme.radius.sm,
  },
  readOnlyBadgeText: {
    fontFamily: theme.fonts.pixelBold,
    fontSize: 10,
    color: theme.colors.ink,
  },
  form: {
    gap: theme.spacing.sm,
    backgroundColor: theme.colors.background,
    borderWidth: 2,
    borderColor: theme.colors.ink,
    borderRadius: theme.radius.sm,
    padding: theme.spacing.sm,
  },
  formTitle: {
    fontFamily: theme.fonts.sansExtraBold,
    fontSize: theme.fontSize.body,
    color: theme.colors.ink,
  },
  input: {
    minHeight: 50,
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.ink,
    borderWidth: 2,
    borderRadius: theme.radius.sm,
    paddingHorizontal: theme.spacing.md,
    fontFamily: theme.fonts.sansBold,
    fontSize: theme.fontSize.body,
    color: theme.colors.text,
  },
  cancelEditButton: {
    minHeight: 44,
    borderRadius: theme.radius.sm,
    borderWidth: 2,
    borderColor: theme.colors.ink,
    backgroundColor: theme.colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelEditButtonText: {
    fontFamily: theme.fonts.sansBold,
    fontSize: theme.fontSize.body,
    color: theme.colors.textSecondary,
  },
  emptyText: {
    fontFamily: theme.fonts.sansMedium,
    fontSize: theme.fontSize.body,
    color: theme.colors.textSecondary,
    fontStyle: 'italic',
  },
  pairList: {
    gap: theme.spacing.xs,
  },
  customPairRow: {
    backgroundColor: theme.colors.background,
    borderColor: theme.colors.ink,
    borderWidth: 2,
    borderRadius: theme.radius.sm,
    padding: theme.spacing.sm,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  defaultPairRow: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.borderSubtle,
    borderWidth: 1.5,
    borderRadius: theme.radius.sm,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
  },
  pairText: {
    flex: 1,
    fontFamily: theme.fonts.sansBold,
    fontSize: theme.fontSize.body,
    color: theme.colors.text,
  },
  pairActions: {
    flexDirection: 'row',
    gap: theme.spacing.xs,
  },
  smallActionButton: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.radius.sm,
    borderWidth: 1.5,
    borderColor: theme.colors.ink,
    backgroundColor: theme.colors.surface,
  },
  deleteSmallButton: {
    backgroundColor: theme.colors.dangerBg,
  },
  editActionText: {
    fontFamily: theme.fonts.sansExtraBold,
    fontSize: theme.fontSize.caption,
    color: theme.colors.primary,
  },
  deleteActionText: {
    fontFamily: theme.fonts.sansExtraBold,
    fontSize: theme.fontSize.caption,
    color: theme.colors.danger,
  },
  buttonPressed: {
    opacity: 0.8,
  },
});
