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
import { useIAPService } from '../services/iapService';

const ProScreen: React.FC = () => {
  const { isProUser, purchaseProVersion, restorePurchases, isLoading } =
    useIAPService();

  const handleGetProPress = async () => {
    if (!isProUser) {
      try {
        await purchaseProVersion();
      } catch (error) {
        console.error('Purchase failed:', error);
      }
    }
  };

  const handleRestorePurchases = async () => {
    try {
      await restorePurchases();
    } catch (error) {
      console.error('Restore failed:', error);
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
