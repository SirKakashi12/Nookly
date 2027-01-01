import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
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
  it('renders its title and handles presses', () => {
    const onPress = jest.fn();
    render(<Button title="Continue" onPress={onPress} />);
    expect(screen.getByText('Continue')).toBeTruthy();
    fireEvent.press(screen.getByRole('button'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('does not respond while disabled', () => {
    const onPress = jest.fn();
    render(<Button title="Continue" onPress={onPress} disabled />);
    fireEvent.press(screen.getByRole('button'));
    expect(onPress).not.toHaveBeenCalled();
  });
});
