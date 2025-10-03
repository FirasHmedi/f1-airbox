import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { logEvent } from '../utils/crashlytics';
import {
  formatTimeRemaining,
  getTrialStatus,
  isFirstLaunch,
  markAppAsLaunched,
  startTrial,
  TrialStatus,
} from '../utils/trialManager';

interface TrialCounterProps {
  onTrialStart?: () => void;
  onTrialExpired?: () => void;
  style?: any;
}

const TrialCounter: React.FC<TrialCounterProps> = ({
  onTrialStart,
  onTrialExpired,
  style,
}) => {
  const [trialStatus, setTrialStatus] = useState<TrialStatus>({
    isTrialActive: false,
    daysRemaining: 0,
    hoursRemaining: 0,
    minutesRemaining: 0,
    isExpired: false,
    hasUsedTrial: false,
  });

  // Update trial status
  const updateTrialStatus = async () => {
    try {
      const status = await getTrialStatus();
      setTrialStatus(status);

      // Auto-start trial on first app launch
      const firstLaunch = await isFirstLaunch();
      if (
        firstLaunch &&
        !status.hasUsedTrial &&
        !status.isTrialActive &&
        !status.isExpired
      ) {
        await markAppAsLaunched();
        await startTrial();
        const newStatus = await getTrialStatus();
        setTrialStatus(newStatus);

        if (onTrialStart) {
          onTrialStart();
        }

        logEvent('Trial: Auto-started on first app launch');
      }

      // Call expired callback if trial just expired
      if (status.isExpired && trialStatus.isTrialActive && onTrialExpired) {
        onTrialExpired();
      }
    } catch (error) {
      console.error('Error updating trial status:', error);
    }
  };

  // Update status on mount and every minute
  useEffect(() => {
    updateTrialStatus();

    // Update every minute
    const interval = setInterval(updateTrialStatus, 60000);

    return () => clearInterval(interval);
  }, []);

  // Don't show if trial is expired
  if (trialStatus.hasUsedTrial && trialStatus.isExpired) {
    return null;
  }

  return (
    <View style={[styles.container, style]}>
      <Text style={styles.label}>Pro version free trial</Text>
      {trialStatus.isTrialActive && (
        <Text style={styles.timeText}>{formatTimeRemaining(trialStatus)}</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 8,
  },
  label: {
    color: '#FF4D4D',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 5,
    opacity: 0.9,
  },
  timeText: {
    color: '#FF4D4D',
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
});

export default TrialCounter;
