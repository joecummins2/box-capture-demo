import React from 'react';
import { View, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import PrimaryButton from './PrimaryButton';

type BottomActionBarProps = {
  primaryTitle?: string;
  primaryOnPress?: () => void;
  // Primary button always uses 'primary' variant per standard

  secondaryTitle?: string;
  secondaryOnPress?: () => void;
  // Secondary button always uses 'ghost' variant per standard

  style?: StyleProp<ViewStyle>;
};

export default function BottomActionBar({
  primaryTitle,
  primaryOnPress,
  secondaryTitle,
  secondaryOnPress,
  style,
}: BottomActionBarProps) {
  const hasPrimary = Boolean(primaryTitle && primaryOnPress);
  const hasSecondary = Boolean(secondaryTitle && secondaryOnPress);

  if (!hasPrimary && !hasSecondary) return null;

  return (
    <View style={[styles.footer, style]}>
      {hasPrimary && (
        <PrimaryButton title={primaryTitle as string} onPress={primaryOnPress as () => void} />
      )}
      {hasPrimary && hasSecondary ? <View style={{ height: 8 }} /> : null}
      {hasSecondary && (
        <PrimaryButton variant="ghost" title={secondaryTitle as string} onPress={secondaryOnPress as () => void} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  footer: { paddingTop: 12, paddingBottom: 20 },
});



