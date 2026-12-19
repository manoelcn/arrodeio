import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { theme } from '../theme/theme';
import { CordelCard } from './CordelCard';

interface ConfirmModalProps {
  readonly visible: boolean;
  readonly title: string;
  readonly body: string;
  readonly cancelLabel: string;
  readonly confirmLabel: string;
  readonly tone?: 'danger' | 'barro';
  readonly showWarningIcon?: boolean;
  readonly onCancel: () => void;
  readonly onConfirm: () => void;
}

export function ConfirmModal({
  visible,
  title,
  body,
  cancelLabel,
  confirmLabel,
  tone = 'danger',
  showWarningIcon = false,
  onCancel,
  onConfirm,
}: ConfirmModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View style={styles.modalOverlay}>
        <CordelCard
          size="md"
          backgroundColor={theme.colors.background}
          style={styles.modalCardWrapper}
          contentStyle={styles.modalCard}
        >
          {showWarningIcon ? (
            <View style={styles.iconBox}>
              <Text style={styles.iconText}>⚠️</Text>
            </View>
          ) : null}

          <View style={styles.textBlock}>
            <Text style={styles.modalTitle}>{title}</Text>
            <Text style={styles.modalBody}>{body}</Text>
          </View>

          <View style={styles.modalActions}>
            <Pressable
              style={({ pressed }) => [
                styles.actionButton,
                styles.cancelButton,
                pressed && styles.cancelButtonPressed,
              ]}
              onPress={onCancel}
              accessibilityRole="button"
            >
              <Text style={styles.cancelButtonText}>{cancelLabel}</Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [
                styles.actionButton,
                styles.confirmButton,
                tone === 'barro' && styles.confirmButtonBarro,
                pressed && styles.confirmButtonPressed,
              ]}
              onPress={onConfirm}
              accessibilityRole="button"
            >
              <Text style={styles.confirmButtonText}>{confirmLabel}</Text>
            </Pressable>
          </View>
        </CordelCard>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: theme.colors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.lg,
  },
  modalCardWrapper: {
    width: '100%',
    maxWidth: 360,
  },
  modalCard: {
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
    alignItems: 'center',
  },
  iconBox: {
    width: 52,
    height: 52,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.dangerBg,
    borderWidth: 2,
    borderColor: theme.colors.danger,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconText: {
    fontSize: 24,
  },
  textBlock: {
    alignItems: 'center',
    gap: 6,
  },
  modalTitle: {
    fontFamily: theme.fonts.displayBold,
    fontSize: theme.fontSize.subtitle,
    color: theme.colors.ink,
    textAlign: 'center',
  },
  modalBody: {
    fontFamily: theme.fonts.sansMedium,
    fontSize: theme.fontSize.caption,
    color: theme.colors.textSecondary,
    lineHeight: 20,
    textAlign: 'center',
  },
  modalActions: {
    width: '100%',
    flexDirection: 'row',
    gap: theme.spacing.sm,
    paddingTop: 4,
  },
  actionButton: {
    flex: 1,
    minHeight: 46,
    borderRadius: theme.radius.sm,
    borderWidth: 2,
    borderColor: theme.colors.ink,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.sm,
  },
  cancelButton: {
    backgroundColor: theme.colors.surface,
    borderBottomWidth: 4,
  },
  cancelButtonPressed: {
    backgroundColor: theme.colors.surfaceMuted,
    borderBottomWidth: 2,
    transform: [{ translateY: 2 }],
  },
  cancelButtonText: {
    fontFamily: theme.fonts.sansBold,
    fontSize: theme.fontSize.caption,
    color: theme.colors.ink,
    textAlign: 'center',
  },
  confirmButton: {
    backgroundColor: theme.colors.danger,
    borderBottomWidth: 4,
  },
  confirmButtonBarro: {
    backgroundColor: theme.colors.primary,
  },
  confirmButtonPressed: {
    borderBottomWidth: 2,
    transform: [{ translateY: 2 }],
  },
  confirmButtonText: {
    fontFamily: theme.fonts.sansBold,
    fontSize: theme.fontSize.caption,
    color: theme.colors.primaryText,
    textAlign: 'center',
  },
});
