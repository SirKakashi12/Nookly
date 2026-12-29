import { useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  type TextInputProps,
  View,
} from 'react-native';

type InputProps = TextInputProps & {
  label?: string;
  error?: string;
};

export default function Input({ label, error, ...props }: InputProps) {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={styles.container}>
      {label ? <Text style={styles.label}>{label}</Text> : null}

      <TextInput
        {...props}
        accessibilityLabel={props.accessibilityLabel ?? label}
        onBlur={(event) => {
          setIsFocused(false);
          props.onBlur?.(event);
        }}
        onFocus={(event) => {
          setIsFocused(true);
          props.onFocus?.(event);
        }}
        style={[
          styles.input,
          isFocused && styles.focused,
          error && styles.error,
          props.style,
        ]}
      />

      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    gap: 6,
  },
  label: {
    color: '#14211F',
    fontSize: 14,
    fontWeight: '600',
  },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: '#E2E9E7',
    borderRadius: 12,
    paddingHorizontal: 12,
    color: '#14211F',
    backgroundColor: '#FFFFFF',
    fontSize: 15,
  },
  focused: {
    borderWidth: 2,
    borderColor: '#0F766E',
  },
  error: {
    borderColor: '#B91C1C',
  },
  errorText: {
    color: '#B91C1C',
    fontSize: 12,
  },
});
