import { useFocusEffect, useNavigation } from '@react-navigation/native';
import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import IAPDebugCard from '../cards/IAPDebugCard';
import ProButton from '../cards/ProButton';
import { useIAP } from '../contexts/IAPContext';
import { logEvent, recordError } from '../utils/crashlytics';
import { simulatePurchase } from '../utils/testSecureStorage';

const ProScreen: React.FC = () => {
  const navigation = useNavigation();
  const {
    isProUser,
    purchaseProVersion,
    restorePurchases,
    isLoading,
    refreshProStatus,
    clearProData,
  } = useIAP();

  // Refresh pro status when ProScreen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      refreshProStatus();
    }, [refreshProStatus])
  );

  const handleGetProPress = async () => {
    if (!isProUser) {
      try {
        logEvent('ProScreen: Purchase button pressed');
        await purchaseProVersion();
        await refreshProStatus();
      } catch (error) {
        console.error('Purchase failed:', error);
        recordError(error instanceof Error ? error : new Error(String(error)));
        logEvent('ProScreen: Purchase failed');
      }
    }
  };

  const handleRestorePurchases = async () => {
    try {
      logEvent('ProScreen: Restore purchases pressed');
      await restorePurchases();
      await refreshProStatus();
    } catch (error) {
      console.error('Restore failed:', error);
      recordError(error instanceof Error ? error : new Error(String(error)));
      logEvent('ProScreen: Restore failed');
    }
  };

  const handleTestGetPro = async () => {
    try {
      logEvent('ProScreen: Test purchase pressed');
      await simulatePurchase(`test_purchase_${Date.now()}`);
      await refreshProStatus();
    } catch (error) {
      console.error('Test purchase failed:', error);
      recordError(error instanceof Error ? error : new Error(String(error)));
      logEvent('ProScreen: Test purchase failed');
    }
  };

  const handleClearProData = async () => {
    try {
      logEvent('ProScreen: Clear pro data pressed');
      await clearProData();
    } catch (error) {
      console.error('Failed to clear pro data:', error);
      recordError(error instanceof Error ? error : new Error(String(error)));
      logEvent('ProScreen: Clear pro data failed');
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>F1 Widgi Pro</Text>
        <Text style={styles.subtitle}>Unlock the ultimate F1 experience</Text>
      </View>

      {/* Pro Status */}
      {isProUser && (
        <View style={styles.statusContainer}>
          <View style={[styles.statusBadge, styles.proBadge]}>
            <Text style={styles.statusText}>✓ PRO ACTIVE</Text>
          </View>
        </View>
      )}

      {/* Action Buttons */}
      <View style={styles.actionsContainer}>
        <ProButton
          onPress={handleGetProPress}
          variant="pro"
          style={styles.getProButton}
        />

        <TouchableOpacity
          style={[styles.restoreButton, isLoading && styles.buttonDisabled]}
          onPress={handleRestorePurchases}
          disabled={isLoading}
        >
          <Text style={styles.restoreButtonText}>
            {isLoading ? 'Restoring...' : 'Restore Purchases'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.clearButton, isLoading && styles.buttonDisabled]}
          onPress={handleTestGetPro}
          disabled={isLoading}
        >
          <Text style={styles.clearButtonText}>Test Get Pro</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.clearButton, isLoading && styles.buttonDisabled]}
          onPress={handleClearProData}
          disabled={isLoading}
        >
          <Text style={styles.clearButtonText}>Clear Pro Data</Text>
        </TouchableOpacity>
      </View>

      {/* Pro Features */}
      <View style={styles.featuresContainer}>
        <Text style={styles.sectionTitle}>Pro Features</Text>

        <View style={styles.featureItem}>
          <Text style={styles.featureIcon}>📱</Text>
          <View style={styles.featureContent}>
            <Text style={styles.featureTitle}>Premium Widgets</Text>
            <Text style={styles.featureDescription}>
              Access to exclusive F1 widgets with real-time data, race
              schedules, and driver standings
            </Text>
          </View>
        </View>

        <View style={styles.featureItem}>
          <Text style={styles.featureIcon}>🚫</Text>
          <View style={styles.featureContent}>
            <Text style={styles.featureTitle}>Ad-Free Experience</Text>
            <Text style={styles.featureDescription}>
              Enjoy uninterrupted F1 content without any advertisements
            </Text>
          </View>
        </View>

        <View style={styles.featureItem}>
          <Text style={styles.featureIcon}>⚡</Text>
          <View style={styles.featureContent}>
            <Text style={styles.featureTitle}>Priority Updates</Text>
            <Text style={styles.featureDescription}>
              Get the latest features and updates before everyone else
            </Text>
          </View>
        </View>

        <View style={styles.featureItem}>
          <Text style={styles.featureIcon}>🎯</Text>
          <View style={styles.featureContent}>
            <Text style={styles.featureTitle}>Advanced Analytics</Text>
            <Text style={styles.featureDescription}>
              Detailed race statistics, lap times, and performance insights
            </Text>
          </View>
        </View>
      </View>

      {/* IAP Debug Card */}
      <View style={styles.debugContainer}>
        <Text style={styles.sectionTitle}>Debug Information</Text>
        <IAPDebugCard />
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Questions? Contact support at support@f1widgi.com
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  header: {
    padding: 20,
    paddingTop: 60,
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#CCCCCC',
    textAlign: 'center',
  },
  statusContainer: {
    padding: 20,
    alignItems: 'center',
  },
  statusBadge: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 2,
  },
  proBadge: {
    backgroundColor: '#00d4aa',
    borderColor: '#00d4aa',
  },
  freeBadge: {
    backgroundColor: '#FF4D4D',
    borderColor: '#FF4D4D',
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  featuresContainer: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 16,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 20,
    padding: 16,
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#2a2a2a',
  },
  featureIcon: {
    fontSize: 24,
    marginRight: 16,
    marginTop: 2,
  },
  featureContent: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: 14,
    color: '#CCCCCC',
    lineHeight: 20,
  },
  debugContainer: {
    padding: 20,
  },
  actionsContainer: {
    padding: 20,
    paddingTop: 10,
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
  },
  getProButton: {
    marginBottom: 15,
    width: '100%',
  },
  restoreButton: {
    backgroundColor: '#2a2a2a',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#3a3a3a',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  restoreButtonText: {
    color: '#CCCCCC',
    fontSize: 16,
    fontWeight: '500',
  },
  clearButton: {
    backgroundColor: '#FF6B6B',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    marginTop: 10,
  },
  clearButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '500',
    textAlign: 'center',
  },
  footer: {
    padding: 20,
    alignItems: 'center',
  },
  footerText: {
    color: '#666666',
    fontSize: 12,
    textAlign: 'center',
  },
});

export default ProScreen;
