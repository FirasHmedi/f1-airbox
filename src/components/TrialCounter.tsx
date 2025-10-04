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
      <View style={styles.trialCard}>
        <View style={styles.trialHeader}>
          <Text style={styles.trialIcon}>⭐</Text>
          <Text style={styles.label}>PRO VERSION FREE TRIAL</Text>
        </View>
        {trialStatus.isTrialActive && (
          <View style={styles.timeContainer}>
            <Text style={styles.timeText}>
              {formatTimeRemaining(trialStatus)}
            </Text>
            <Text style={styles.timeLabel}>remaining</Text>
          </View>
        )}
        {!trialStatus.isTrialActive && !trialStatus.hasUsedTrial && (
          <Text style={styles.availableText}>Available now</Text>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 8,
    paddingHorizontal: 20,
  },
  trialCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderWidth: 2,
    borderColor: '#FF4D4D',
    alignItems: 'center',
    minWidth: 280,
    shadowColor: '#FF4D4D',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  trialHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  trialIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  label: {
    color: '#FF4D4D',
    fontSize: 14,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  timeContainer: {
    alignItems: 'center',
  },
  timeText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 2,
  },
  timeLabel: {
    color: '#CCCCCC',
    fontSize: 12,
    fontWeight: '500',
    textAlign: 'center',
    opacity: 0.8,
  },
  availableText: {
    color: '#00FF88',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 4,
  },
});

export default TrialCounter;
