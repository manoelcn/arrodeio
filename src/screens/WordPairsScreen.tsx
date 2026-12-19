import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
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
  readonly usedPairIds?: readonly string[];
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
  usedPairIds = [],
  usedPairCount,
  onAddPair,
  onUpdatePair,
  onDeletePair,
  onResetHistory,
  onBack,
}: WordPairsScreenProps) {
  const [activeTab, setActiveTab] = useState<'custom' | 'default'>('custom');
  const [firstWord, setFirstWord] = useState('');
  const [secondWord, setSecondWord] = useState('');
  const [editingPairId, setEditingPairId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [historyMessage, setHistoryMessage] = useState<string | null>(null);

  const totalPairsCount = defaultPairs.length + customPairs.length;
  const usedIdSet = useMemo(() => new Set(usedPairIds), [usedPairIds]);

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
    setActiveTab('custom');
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
    <View style={styles.screen}>
      <View style={styles.topBar}>
        <Pressable
          onPress={onBack}
          accessibilityRole="button"
          style={styles.backHit}
        >
          <Text style={styles.backText}>← Voltar</Text>
        </Pressable>

        <Text style={styles.topBarTitle}>PALAVRAS</Text>

        <Pressable
          onPress={() => void handleResetHistory()}
          accessibilityRole="button"
          accessibilityLabel="Reiniciar histórico"
          style={styles.resetHit}
        >
          <Text style={styles.resetText}>Reiniciar hist.</Text>
        </Pressable>
      </View>

      <View style={styles.tabsRow}>
        <Pressable
          style={[styles.tabButton, activeTab === 'custom' && styles.tabActive]}
          onPress={() => setActiveTab('custom')}
          accessibilityRole="tab"
          accessibilityState={{ selected: activeTab === 'custom' }}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === 'custom' && styles.tabTextActive,
            ]}
          >
            Meus Pares ({customPairs.length})
          </Text>
        </Pressable>

        <Pressable
          style={[styles.tabButton, activeTab === 'default' && styles.tabActive]}
          onPress={() => setActiveTab('default')}
          accessibilityRole="tab"
          accessibilityState={{ selected: activeTab === 'default' }}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === 'default' && styles.tabTextActive,
            ]}
          >
            Padrão ({defaultPairs.length})
          </Text>
        </Pressable>
      </View>

      <View style={styles.historyStrip}>
        <Text style={styles.historyText}>
          Usados no histórico: {usedPairCount}/{totalPairsCount}
        </Text>
        <Text style={styles.historyText}>Não repetem até esgotar</Text>
      </View>

      {historyMessage ? (
        <View style={styles.historyFeedbackWrap}>
          <Text style={styles.historyFeedback}>{historyMessage}</Text>
        </View>
      ) : null}

      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        {activeTab === 'custom' ? (
          <>
            <View style={styles.formCard}>
              <Text style={styles.formTitle}>
                {editingPairId ? 'Editando par:' : 'Novo par personalizado:'}
              </Text>

              <View style={styles.inputsRow}>
                <TextInput
                  style={styles.input}
                  value={firstWord}
                  onChangeText={(value) => {
                    setFirstWord(value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder="Palavra 1"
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
                  placeholder="Palavra 2"
                  placeholderTextColor={theme.colors.textSecondary}
                  accessibilityLabel="Segunda palavra"
                  autoCapitalize="sentences"
                  returnKeyType="done"
                  onSubmitEditing={() => void handleSubmit()}
                />
              </View>

              {errorMessage ? (
                <Text style={styles.errorText}>{errorMessage}</Text>
              ) : null}

              <Pressable
                style={({ pressed }) => [
                  styles.submitButton,
                  pressed && styles.submitButtonPressed,
                ]}
                onPress={() => void handleSubmit()}
                accessibilityRole="button"
              >
                <Text style={styles.submitButtonText}>
                  {editingPairId ? 'Salvar alteração' : '+ Adicionar Par'}
                </Text>
              </Pressable>

              {editingPairId ? (
                <Pressable
                  style={styles.cancelEditButton}
                  onPress={clearForm}
                  accessibilityRole="button"
                >
                  <Text style={styles.cancelEditText}>Cancelar edição</Text>
                </Pressable>
              ) : null}
            </View>

            {customPairs.length === 0 ? (
              <View style={styles.emptyCard}>
                <Text style={styles.emptyText}>
                  Nenhum par cadastrado ainda. Crie o primeiro acima!
                </Text>
              </View>
            ) : (
              <View style={styles.pairList}>
                {customPairs.map((pair) => (
                  <View key={pair.id} style={styles.customPairRow}>
                    <Text style={styles.pairText} numberOfLines={1}>
                      {pair.words[0]} <Text style={styles.pairCross}>×</Text>{' '}
                      {pair.words[1]}
                    </Text>
                    <View style={styles.pairActions}>
                      <Pressable
                        style={({ pressed }) => [
                          styles.editActionButton,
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
                          styles.deleteActionButton,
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
          </>
        ) : (
          <>
            <Text style={styles.defaultHint}>
              Baralho oficial curado em pt-BR (somente leitura):
            </Text>

            <View style={styles.pairList}>
              {defaultPairs.map((pair) => {
                const isUsed = usedIdSet.has(pair.id);
                return (
                  <View key={pair.id} style={styles.defaultPairRow}>
                    <Text style={styles.pairText} numberOfLines={1}>
                      {pair.words[0]}{' '}
                      <Text style={styles.defaultCross}>×</Text>{' '}
                      {pair.words[1]}
                    </Text>
                    <Text
                      style={[
                        styles.statusText,
                        isUsed ? styles.statusUsed : styles.statusAvailable,
                      ]}
                    >
                      {isUsed ? 'Já jogado' : 'Disponível'}
                    </Text>
                  </View>
                );
              })}
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    backgroundColor: theme.colors.surface,
    borderBottomWidth: 2,
    borderBottomColor: theme.colors.ink,
  },
  backHit: {
    paddingVertical: 4,
    paddingRight: 8,
  },
  backText: {
    fontFamily: theme.fonts.sansExtraBold,
    fontSize: 13,
    color: theme.colors.ink,
  },
  topBarTitle: {
    fontFamily: theme.fonts.pixelBold,
    fontSize: 13,
    color: theme.colors.ink,
  },
  resetHit: {
    paddingVertical: 4,
    paddingLeft: 8,
  },
  resetText: {
    fontFamily: theme.fonts.sansBold,
    fontSize: 11,
    color: theme.colors.primary,
    textDecorationLine: 'underline',
  },
  tabsRow: {
    flexDirection: 'row',
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.sm,
    gap: 8,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: theme.radius.sm,
    borderWidth: 2,
    borderColor: 'rgba(31, 22, 41, 0.2)',
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabActive: {
    backgroundColor: theme.colors.sol,
    borderColor: theme.colors.ink,
  },
  tabText: {
    fontFamily: theme.fonts.sansBold,
    fontSize: 13,
    color: theme.colors.textSecondary,
  },
  tabTextActive: {
    color: theme.colors.ink,
  },
  historyStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.md,
    paddingTop: 8,
    paddingBottom: 2,
  },
  historyText: {
    fontFamily: theme.fonts.sansBold,
    fontSize: 11,
    color: theme.colors.textSecondary,
  },
  historyFeedbackWrap: {
    paddingHorizontal: theme.spacing.md,
    paddingTop: 4,
  },
  historyFeedback: {
    fontFamily: theme.fonts.sansExtraBold,
    fontSize: 12,
    color: theme.colors.mandacaru,
  },
  container: {
    flexGrow: 1,
    padding: theme.spacing.md,
    gap: 12,
  },
  formCard: {
    backgroundColor: theme.colors.surface,
    borderWidth: 2,
    borderColor: theme.colors.ink,
    borderRadius: theme.radius.md,
    padding: 12,
    gap: 10,
  },
  formTitle: {
    fontFamily: theme.fonts.sansExtraBold,
    fontSize: 12,
    color: theme.colors.ink,
  },
  inputsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  input: {
    flex: 1,
    minHeight: 40,
    backgroundColor: theme.colors.background,
    borderColor: 'rgba(31, 22, 41, 0.4)',
    borderWidth: 1.5,
    borderRadius: theme.radius.sm,
    paddingHorizontal: 10,
    fontFamily: theme.fonts.sansBold,
    fontSize: 13,
    color: theme.colors.ink,
  },
  errorText: {
    fontFamily: theme.fonts.sansBold,
    fontSize: 11,
    color: theme.colors.danger,
  },
  submitButton: {
    minHeight: 40,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.primary,
    borderWidth: 2,
    borderColor: theme.colors.ink,
    justifyContent: 'center',
    alignItems: 'center',
  },
  submitButtonPressed: {
    backgroundColor: theme.colors.primaryPressed,
  },
  submitButtonText: {
    fontFamily: theme.fonts.displayBold,
    fontSize: 13,
    color: theme.colors.primaryText,
  },
  cancelEditButton: {
    alignItems: 'center',
    paddingVertical: 4,
  },
  cancelEditText: {
    fontFamily: theme.fonts.sansBold,
    fontSize: 12,
    color: theme.colors.textSecondary,
    textDecorationLine: 'underline',
  },
  emptyCard: {
    padding: 18,
    borderRadius: theme.radius.md,
    backgroundColor: 'rgba(255, 255, 255, 0.65)',
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: 'rgba(31, 22, 41, 0.3)',
    alignItems: 'center',
  },
  emptyText: {
    fontFamily: theme.fonts.sansSemiBold,
    fontSize: 13,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  defaultHint: {
    fontFamily: theme.fonts.sansSemiBold,
    fontSize: 12,
    color: theme.colors.textSecondary,
    paddingHorizontal: 2,
  },
  pairList: {
    gap: 8,
  },
  customPairRow: {
    backgroundColor: theme.colors.surface,
    borderColor: 'rgba(31, 22, 41, 0.8)',
    borderWidth: 2,
    borderRadius: theme.radius.sm,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  defaultPairRow: {
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    borderColor: 'rgba(31, 22, 41, 0.25)',
    borderWidth: 1.5,
    borderRadius: theme.radius.sm,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  pairText: {
    flex: 1,
    fontFamily: theme.fonts.sansBold,
    fontSize: 13,
    color: theme.colors.ink,
  },
  pairCross: {
    color: theme.colors.primary,
  },
  defaultCross: {
    color: 'rgba(31, 22, 41, 0.4)',
  },
  pairActions: {
    flexDirection: 'row',
    gap: 6,
    flexShrink: 0,
  },
  editActionButton: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 6,
    backgroundColor: theme.colors.background,
  },
  deleteActionButton: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 6,
    backgroundColor: theme.colors.dangerBg,
  },
  editActionText: {
    fontFamily: theme.fonts.sansBold,
    fontSize: 11,
    color: theme.colors.ink,
  },
  deleteActionText: {
    fontFamily: theme.fonts.sansBold,
    fontSize: 11,
    color: theme.colors.danger,
  },
  statusText: {
    fontFamily: theme.fonts.sansBold,
    fontSize: 11,
    flexShrink: 0,
  },
  statusUsed: {
    color: 'rgba(31, 22, 41, 0.4)',
  },
  statusAvailable: {
    color: theme.colors.mandacaru,
  },
  buttonPressed: {
    opacity: 0.75,
  },
});
