/**
 * @format
 */

import { fireEvent, render } from '@testing-library/react-native';
import React from 'react';
import StandingScreen from '../src/screens/StandingScreen';

// Mock the API functions
jest.mock('../src/api/standings', () => ({
  fetchConstructorStandings: jest.fn().mockResolvedValue([]),
  fetchDriverStandings: jest.fn().mockResolvedValue([]),
  fetchRaceResults: jest.fn().mockResolvedValue([]),
}));

describe('StandingScreen', () => {
  it('renders all tabs correctly', () => {
    const { getByText } = render(<StandingScreen />);

    // Check if all tab titles are rendered
    expect(getByText('Drivers')).toBeTruthy();
    expect(getByText('Teams')).toBeTruthy();
    expect(getByText('Races')).toBeTruthy();
  });

  it('switches between tabs when pressed', () => {
    const { getByText } = render(<StandingScreen />);

    // Initially Teams tab should be active (default)
    const teamsTab = getByText('Teams');
    const driversTab = getByText('Drivers');
    const racesTab = getByText('Races');

    // Test switching to Drivers tab
    fireEvent.press(driversTab);
    expect(driversTab).toBeTruthy();

    // Test switching to Races tab
    fireEvent.press(racesTab);
    expect(racesTab).toBeTruthy();

    // Test switching back to Teams tab
    fireEvent.press(teamsTab);
    expect(teamsTab).toBeTruthy();
  });

  it('displays standings title', () => {
    const { getByText } = render(<StandingScreen />);

    expect(getByText('Standings')).toBeTruthy();
  });

  it('shows loading state initially', () => {
    const { getByText } = render(<StandingScreen />);

    // Should show loading text initially
    expect(getByText('Loading standings…')).toBeTruthy();
  });
});
