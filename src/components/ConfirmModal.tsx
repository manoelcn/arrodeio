import React, { useEffect, useRef } from 'react';
import { Animated, Modal, StyleSheet, Text, View } from 'react-native';
import { motion } from '../theme/motion';
import { theme } from '../theme/theme';
import { CordelCard } from './CordelCard';
import { TactilePressable } from './TactilePressable';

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
  const cardAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) {
      cardAnim.setValue(0);
      return;
    }
    cardAnim.setValue(0);
    const animation = Animated.spring(cardAnim, {
      toValue: 1,
      ...motion.spring.pop,
    });
    animation.start();
    return () => {
      animation.stop();
    };
  }, [visible, cardAnim]);

  const cardScale = cardAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.92, 1],
  });
  const cardTranslateY = cardAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [16, 0],
  });

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View style={styles.modalOverlay}>
        <Animated.View
          style={[
            styles.modalCardWrapper,
            {
              opacity: cardAnim,
              transform: [{ translateY: cardTranslateY }, { scale: cardScale }],
            },
          ]}
        >
          <CordelCard
            size="md"
            backgroundColor={theme.colors.background}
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
              <TactilePressable
                containerStyle={styles.actionButtonSlot}
                style={[styles.actionButton, styles.cancelButton]}
                pressedStyle={[styles.actionButtonPressed, styles.cancelButtonPressed]}
                pressTranslateY={2}
                pressScale={0.97}
                onPress={onCancel}
                accessibilityRole="button"
              >
                <Text style={styles.cancelButtonText}>{cancelLabel}</Text>
              </TactilePressable>
              <TactilePressable
                containerStyle={styles.actionButtonSlot}
                style={[
                  styles.actionButton,
                  styles.confirmButton,
                  tone === 'barro' && styles.confirmButtonBarro,
                ]}
                pressedStyle={styles.actionButtonPressed}
                pressTranslateY={2}
                pressScale={0.97}
                onPress={onConfirm}
                accessibilityRole="button"
              >
                <Text style={styles.confirmButtonText}>{confirmLabel}</Text>
              </TactilePressable>
            </View>
          </CordelCard>
        </Animated.View>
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
  actionButtonSlot: {
    flex: 1,
  },
  actionButton: {
    minHeight: 46,
    borderRadius: theme.radius.sm,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: theme.colors.ink,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.sm,
  },
  actionButtonPressed: {
    borderBottomWidth: 2,
  },
  cancelButton: {
    backgroundColor: theme.colors.surface,
  },
  cancelButtonPressed: {
    backgroundColor: theme.colors.surfaceMuted,
  },
  cancelButtonText: {
    fontFamily: theme.fonts.sansBold,
    fontSize: theme.fontSize.caption,
    color: theme.colors.ink,
    textAlign: 'center',
  },
  confirmButton: {
    backgroundColor: theme.colors.danger,
  },
  confirmButtonBarro: {
    backgroundColor: theme.colors.primary,
  },
  confirmButtonText: {
    fontFamily: theme.fonts.sansBold,
    fontSize: theme.fontSize.caption,
    color: theme.colors.primaryText,
    textAlign: 'center',
  },
});
