import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { theme } from '../theme/theme';

interface ConfirmModalProps {
  readonly visible: boolean;
  readonly title: string;
  readonly body: string;
  readonly cancelLabel: string;
  readonly confirmLabel: string;
  readonly onCancel: () => void;
  readonly onConfirm: () => void;
}

export function ConfirmModal({
  visible,
  title,
  body,
  cancelLabel,
  confirmLabel,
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
        <View style={styles.modalCard}>
          <Text style={styles.modalTitle}>{title}</Text>
          <Text style={styles.modalBody}>{body}</Text>
          <View style={styles.modalActions}>
            <Pressable
              style={({ pressed }) => [
                styles.cancelButton,
                pressed && styles.buttonPressed,
              ]}
              onPress={onCancel}
              accessibilityRole="button"
            >
              <Text style={styles.cancelButtonText}>{cancelLabel}</Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [
                styles.confirmButton,
                pressed && styles.buttonPressed,
              ]}
              onPress={onConfirm}
              accessibilityRole="button"
            >
              <Text style={styles.confirmButtonText}>{confirmLabel}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: theme.colors.overlay,
    justifyContent: 'center',
    padding: theme.spacing.lg,
  },
  modalCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    ...theme.cardFrame,
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
  },
  modalTitle: {
    fontFamily: theme.fonts.displayBold,
    fontSize: theme.fontSize.subtitle,
    color: theme.colors.text,
  },
  modalBody: {
    fontFamily: theme.fonts.sansMedium,
    fontSize: theme.fontSize.body,
    color: theme.colors.textSecondary,
    lineHeight: 24,
  },
  modalActions: {
    gap: theme.spacing.sm,
  },
  cancelButton: {
    minHeight: 50,
    borderRadius: theme.radius.md,
    borderWidth: 2.5,
    borderColor: theme.colors.ink,
    borderBottomWidth: 4.5,
    backgroundColor: theme.colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontFamily: theme.fonts.displayBold,
    fontSize: theme.fontSize.body,
    color: theme.colors.ink,
  },
  confirmButton: {
    minHeight: 54,
    borderRadius: theme.radius.md,
    borderWidth: 2.5,
    borderColor: theme.colors.ink,
    borderBottomWidth: 5,
    backgroundColor: theme.colors.danger,
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmButtonText: {
    fontFamily: theme.fonts.displayBold,
    fontSize: theme.fontSize.body,
    color: theme.colors.primaryText,
  },
  buttonPressed: {
    borderBottomWidth: 2.5,
    transform: [{ translateY: 2 }],
  },
});
