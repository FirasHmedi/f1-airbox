/**
 * @format
 */

import { render } from '@testing-library/react-native';
import React from 'react';
import App from '../App';

test('renders without crashing', () => {
  const { getByTestId } = render(<App />);
  expect(getByTestId('app-root')).toBeTruthy();
});
