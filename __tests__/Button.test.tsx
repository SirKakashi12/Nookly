import React from 'react';
import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render } from '@testing-library/react-native';
import Button from '../src/components/Button';

jest.mock('../src/theme', () => ({
  useTheme: () => ({
    colors: {
      primary: '#6750A4',
      accent: '#D0BCFF',
      error: '#B3261E',
      surface: '#FFFFFF',
      onPrimary: '#FFFFFF',
    },
  }),
}));

describe('Button', () => {
  it('renders its title and handles presses', async () => {
    const onPress = jest.fn();
    const { getByRole, getByText } = await render(<Button title="Continue" onPress={onPress} />);
    expect(getByText('Continue')).toBeTruthy();
    fireEvent.press(getByRole('button'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('does not respond while disabled', async () => {
    const onPress = jest.fn();
    const { getByRole } = await render(<Button title="Continue" onPress={onPress} disabled />);
    fireEvent.press(getByRole('button'));
    expect(onPress).not.toHaveBeenCalled();
  });
});
