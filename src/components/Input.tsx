import { useState } from 'react';
import { StyleSheet, Text, TextInput, type TextInputProps, View } from 'react-native';
import { useTheme } from '../theme';

type InputProps = TextInputProps & { label?: string; error?: string };

export default function Input({ label, error, ...props }: InputProps) {
  const [isFocused, setIsFocused] = useState(false);
  const { colors } = useTheme();
  return (
    <View style={styles.container}>
      {label ? <Text style={[styles.label, { color: colors.text }]}>{label}</Text> : null}
      <TextInput {...props} placeholderTextColor={colors.textMuted} accessibilityLabel={props.accessibilityLabel ?? label}
        onBlur={(event) => { setIsFocused(false); props.onBlur?.(event); }}
        onFocus={(event) => { setIsFocused(true); props.onFocus?.(event); }}
        style={[styles.input, { borderColor: error ? colors.error : isFocused ? colors.primary : colors.border, color: colors.text, backgroundColor: colors.surface, borderWidth: isFocused ? 2 : 1 }, props.style]} />
      {error ? <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: '100%', gap: 6 },
  label: { fontSize: 14, fontWeight: '600' },
  input: { minHeight: 48, borderRadius: 12, paddingHorizontal: 12, fontSize: 15 },
  errorText: { fontSize: 12 },
});
