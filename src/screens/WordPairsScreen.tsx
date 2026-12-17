import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { PrimaryButton } from '../components/PrimaryButton';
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
        <Pressable
          style={({ pressed }) => [
            styles.backButton,
            pressed && styles.buttonPressed,
          ]}
          onPress={onBack}
          accessibilityRole="button"
        >
          <Text style={styles.backButtonText}>← Voltar</Text>
        </Pressable>
      </View>

      <View style={styles.header}>
        <Text style={styles.title}>Pares de Palavras</Text>
        <Text style={styles.subtitle}>
          Gerencie seus pares personalizados e consulte os Pares Padrão do jogo.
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
        <Pressable
          style={({ pressed }) => [
            styles.secondaryButton,
            pressed && styles.buttonPressed,
          ]}
          onPress={() => void handleResetHistory()}
          accessibilityRole="button"
        >
          <Text style={styles.secondaryButtonText}>Reiniciar histórico</Text>
        </Pressable>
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
            {editingPairId ? 'Editando par' : 'Novo par personalizado'}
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

          {errorMessage ? (
            <View style={styles.errorBox} accessibilityRole="alert">
              <Text style={styles.errorText}>{errorMessage}</Text>
            </View>
          ) : null}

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
  backButton: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  backButtonText: {
    fontSize: theme.fontSize.body,
    fontWeight: '700',
    color: theme.colors.text,
  },
  header: {
    gap: theme.spacing.xs,
  },
  title: {
    fontSize: theme.fontSize.title,
    fontWeight: '800',
    color: theme.colors.text,
  },
  subtitle: {
    fontSize: theme.fontSize.body,
    color: theme.colors.textSecondary,
  },
  historyCard: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderWidth: 1.5,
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
    fontSize: theme.fontSize.caption,
    fontWeight: '700',
    color: theme.colors.civilBadgeText,
  },
  customSectionCard: {
    backgroundColor: theme.colors.accentBg,
    borderColor: theme.colors.accentBorder,
    borderWidth: 1.5,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    gap: theme.spacing.md,
  },
  defaultSectionCard: {
    backgroundColor: theme.colors.surfaceMuted,
    borderColor: theme.colors.border,
    borderWidth: 1.5,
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
    fontSize: theme.fontSize.subtitle,
    fontWeight: '800',
    color: theme.colors.text,
  },
  sectionHint: {
    fontSize: theme.fontSize.caption,
    color: theme.colors.textSecondary,
  },
  editableBadge: {
    backgroundColor: theme.colors.civilBadgeBg,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
    borderRadius: theme.radius.pill,
  },
  editableBadgeText: {
    fontSize: theme.fontSize.caption,
    fontWeight: '700',
    color: theme.colors.civilBadgeText,
  },
  readOnlyBadge: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderWidth: 1,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
    borderRadius: theme.radius.pill,
  },
  readOnlyBadgeText: {
    fontSize: theme.fontSize.caption,
    fontWeight: '700',
    color: theme.colors.textSecondary,
  },
  form: {
    gap: theme.spacing.sm,
  },
  formTitle: {
    fontSize: theme.fontSize.body,
    fontWeight: '700',
    color: theme.colors.text,
  },
  input: {
    minHeight: 52,
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderWidth: 1.5,
    borderRadius: theme.radius.sm,
    paddingHorizontal: theme.spacing.md,
    fontSize: theme.fontSize.body,
    color: theme.colors.text,
  },
  errorBox: {
    backgroundColor: theme.colors.dangerBg,
    borderColor: theme.colors.danger,
    borderWidth: 1,
    borderRadius: theme.radius.sm,
    padding: theme.spacing.sm,
  },
  errorText: {
    fontSize: theme.fontSize.caption,
    fontWeight: '600',
    color: theme.colors.danger,
  },
  secondaryButton: {
    minHeight: 48,
    borderRadius: theme.radius.md,
    borderWidth: 1.5,
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.md,
  },
  secondaryButtonText: {
    fontSize: theme.fontSize.body,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  cancelEditButton: {
    minHeight: 44,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelEditButtonText: {
    fontSize: theme.fontSize.body,
    fontWeight: '600',
    color: theme.colors.textSecondary,
  },
  emptyText: {
    fontSize: theme.fontSize.body,
    color: theme.colors.textSecondary,
    fontStyle: 'italic',
  },
  pairList: {
    gap: theme.spacing.xs,
  },
  customPairRow: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderWidth: 1,
    borderRadius: theme.radius.sm,
    padding: theme.spacing.sm,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  defaultPairRow: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderWidth: 1,
    borderRadius: theme.radius.sm,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
  },
  pairText: {
    flex: 1,
    fontSize: theme.fontSize.body,
    fontWeight: '600',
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
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surfaceMuted,
  },
  editActionText: {
    fontSize: theme.fontSize.caption,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  deleteActionText: {
    fontSize: theme.fontSize.caption,
    fontWeight: '700',
    color: theme.colors.danger,
  },
  buttonPressed: {
    opacity: 0.85,
  },
});
