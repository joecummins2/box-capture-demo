import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ViewStyle, StyleProp } from 'react-native';

type ButtonVariant = 'primary' | 'secondary' | 'destructive' | 'ghost' | 'dangerLight';

type PrimaryButtonProps = {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  fullWidth?: boolean;
  variant?: ButtonVariant;
  style?: StyleProp<ViewStyle>;
};

export default function PrimaryButton({
  title,
  onPress,
  disabled = false,
  fullWidth = true,
  variant = 'primary',
  style,
}: PrimaryButtonProps) {
  const variantStyle = getVariantStyle(variant, disabled);
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      disabled={disabled}
      style={[styles.base, fullWidth && styles.fullWidth, variantStyle.container, style]}
    >
      <Text style={[styles.text, variantStyle.text]}>{title}</Text>
    </TouchableOpacity>
  );
}

function getVariantStyle(variant: ButtonVariant, disabled: boolean) {
  const baseDisabled = disabled ? { opacity: 0.6 } : null;
  switch (variant) {
    case 'secondary':
      return {
        container: [styles.secondary, baseDisabled],
        text: styles.secondaryText,
      } as const;
    case 'dangerLight':
      return {
        container: [styles.dangerLight, baseDisabled],
        text: styles.dangerLightText,
      } as const;
    case 'destructive':
      return {
        container: [styles.destructive, baseDisabled],
        text: styles.primaryText,
      } as const;
    case 'ghost':
      return {
        container: [styles.ghost, baseDisabled],
        text: styles.ghostText,
      } as const;
    case 'primary':
    default:
      return {
        container: [styles.primary, baseDisabled],
        text: styles.primaryText,
      } as const;
  }
}

const styles = StyleSheet.create({
  base: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullWidth: {
    alignSelf: 'stretch',
  },
  text: {
    fontSize: 16,
    fontWeight: '600',
  },
  primary: {
    backgroundColor: '#2F80ED',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  primaryText: {
    color: '#FFFFFF',
  },
  secondary: {
    backgroundColor: '#EAF2FF',
    borderWidth: 1,
    borderColor: '#BFD4FF',
  },
  secondaryText: {
    color: '#2F80ED',
  },
  destructive: {
    backgroundColor: '#E53935',
  },
  dangerLight: {
    backgroundColor: '#FFE2E0',
    borderWidth: 1,
    borderColor: '#FFB4AE',
  },
  dangerLightText: {
    color: '#B3261E',
    fontWeight: '700',
  },
  ghost: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#D0D5DD',
  },
  ghostText: {
    color: '#11181C',
  },
});


