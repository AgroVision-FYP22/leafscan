import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import ManualInput from '../components/weather/ManualInput';

describe('ManualInput component', () => {
  it('prevents submit when empty; submits after valid input', () => {
    const onClose = jest.fn();
    const onSubmit = jest.fn();

    const { getByText, getByPlaceholderText } = render(
      <ManualInput visible onClose={onClose} onSubmit={onSubmit} />
    );

    const submitBtn = getByText('Submit');
    // Should not submit when fields are empty
    fireEvent.press(submitBtn);
    expect(onSubmit).not.toHaveBeenCalled();

    fireEvent.changeText(getByPlaceholderText('Enter city'), 'Hanoi');
    fireEvent.changeText(getByPlaceholderText('Enter country'), 'Vietnam');

    // Now Press submit
    fireEvent.press(getByText('Submit'));

    expect(onSubmit).toHaveBeenCalledWith({ village: undefined, city: 'Hanoi', country: 'Vietnam' });
    expect(onClose).toHaveBeenCalled();
  });

  it('passes optional village if provided', () => {
    const onClose = jest.fn();
    const onSubmit = jest.fn();

    const { getByText, getByPlaceholderText } = render(
      <ManualInput visible onClose={onClose} onSubmit={onSubmit} />
    );

    fireEvent.changeText(getByPlaceholderText('Enter village'), 'Long Bien');
    fireEvent.changeText(getByPlaceholderText('Enter city'), 'Hanoi');
    fireEvent.changeText(getByPlaceholderText('Enter country'), 'Vietnam');

    fireEvent.press(getByText('Submit'));
    expect(onSubmit).toHaveBeenCalledWith({ village: 'Long Bien', city: 'Hanoi', country: 'Vietnam' });
  });
});
