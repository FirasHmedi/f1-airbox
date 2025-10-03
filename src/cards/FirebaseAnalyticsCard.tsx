import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  getDevicePurchases,
  getPurchaseAnalytics,
  isPurchaseActiveInFirebase,
} from '../services/firebasePurchaseService';
import { getPurchaseToken } from '../utils/secureStorage';

interface AnalyticsData {
  totalPurchases: number;
  activePurchases: number;
  platformBreakdown: Record<string, number>;
  recentPurchases: Array<{
    purchaseToken: string;
    purchaseDate: number;
    platform: string;
    deviceId: string;
  }>;
}

const FirebaseAnalyticsCard: React.FC = () => {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [devicePurchases, setDevicePurchases] = useState<any[]>([]);
  const [currentPurchaseStatus, setCurrentPurchaseStatus] = useState<
    boolean | null
  >(null);
  const [loading, setLoading] = useState(false);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      console.log('📊 Loading Firebase analytics...');

      const analyticsData = await getPurchaseAnalytics();
      setAnalytics(analyticsData);

      // Get current device purchases
      const deviceId = 'f1w_1759007142609_c5r29na95'; // This should be dynamic
      const devicePurchasesData = await getDevicePurchases(deviceId);
      setDevicePurchases(devicePurchasesData);

      // Check current purchase status
      const currentToken = await getPurchaseToken();
      if (currentToken) {
        const isActive = await isPurchaseActiveInFirebase(currentToken);
        setCurrentPurchaseStatus(isActive);
      }

      console.log('✅ Analytics loaded successfully');
    } catch (error) {
      console.error('❌ Failed to load analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, []);

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString();
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Firebase Analytics</Text>
        <TouchableOpacity
          style={styles.refreshButton}
          onPress={loadAnalytics}
          disabled={loading}
        >
          <Text style={styles.refreshButtonText}>
            {loading ? 'Loading...' : 'Refresh'}
          </Text>
        </TouchableOpacity>
      </View>

      {analytics && (
        <ScrollView style={styles.content}>
          {/* Current Purchase Status */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Current Purchase</Text>
            <View style={styles.infoRow}>
              <Text style={styles.label}>Status:</Text>
              <Text
                style={[
                  styles.value,
                  currentPurchaseStatus ? styles.success : styles.error,
                ]}
              >
                {currentPurchaseStatus === null
                  ? 'Unknown'
                  : currentPurchaseStatus
                  ? 'Active'
                  : 'Inactive'}
              </Text>
            </View>
          </View>

          {/* Overall Statistics */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Overall Statistics</Text>
            <View style={styles.infoRow}>
              <Text style={styles.label}>Total Purchases:</Text>
              <Text style={styles.value}>{analytics.totalPurchases}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.label}>Active Purchases:</Text>
              <Text style={styles.value}>{analytics.activePurchases}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.label}>Inactive Purchases:</Text>
              <Text style={styles.value}>
                {analytics.totalPurchases - analytics.activePurchases}
              </Text>
            </View>
          </View>

          {/* Platform Breakdown */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Platform Breakdown</Text>
            {Object.entries(analytics.platformBreakdown).map(
              ([platform, count]) => (
                <View key={platform} style={styles.infoRow}>
                  <Text style={styles.label}>{platform}:</Text>
                  <Text style={styles.value}>{count}</Text>
                </View>
              )
            )}
          </View>

          {/* Device Purchases */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Device Purchases</Text>
            {devicePurchases.length > 0 ? (
              devicePurchases.map((purchase, index) => (
                <View key={index} style={styles.purchaseItem}>
                  <Text style={styles.purchaseToken}>
                    {purchase.purchaseToken.substring(0, 20)}...
                  </Text>
                  <Text style={styles.purchaseDate}>
                    {formatDate(purchase.purchaseDate)}
                  </Text>
                </View>
              ))
            ) : (
              <Text style={styles.noData}>No device purchases found</Text>
            )}
          </View>

          {/* Recent Purchases */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Recent Purchases</Text>
            {analytics.recentPurchases.length > 0 ? (
              analytics.recentPurchases.slice(0, 5).map((purchase, index) => (
                <View key={index} style={styles.purchaseItem}>
                  <Text style={styles.purchaseToken}>
                    {purchase.purchaseToken.substring(0, 20)}...
                  </Text>
                  <Text style={styles.purchaseInfo}>
                    {purchase.platform} • {formatDate(purchase.purchaseDate)}
                  </Text>
                </View>
              ))
            ) : (
              <Text style={styles.noData}>No recent purchases</Text>
            )}
          </View>
        </ScrollView>
      )}

      {!analytics && !loading && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Failed to load analytics data</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1a1a1a',
    borderRadius: 15,
    padding: 20,
    marginVertical: 10,
    borderWidth: 1,
    borderColor: '#2a2a2a',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  refreshButton: {
    backgroundColor: '#FF4D4D',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  refreshButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  content: {
    maxHeight: 300,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  label: {
    color: '#CCCCCC',
    fontSize: 14,
    fontWeight: '500',
  },
  value: {
    color: '#FFFFFF',
    fontSize: 14,
    flex: 1,
    textAlign: 'right',
  },
  success: {
    color: '#FF4D4D',
    fontWeight: 'bold',
  },
  error: {
    color: '#FF4D4D',
    fontWeight: 'bold',
  },
  purchaseItem: {
    backgroundColor: '#2a2a2a',
    padding: 10,
    borderRadius: 8,
    marginBottom: 8,
  },
  purchaseToken: {
    color: '#FFFFFF',
    fontSize: 12,
    fontFamily: 'monospace',
    marginBottom: 4,
  },
  purchaseDate: {
    color: '#CCCCCC',
    fontSize: 11,
  },
  purchaseInfo: {
    color: '#CCCCCC',
    fontSize: 11,
  },
  noData: {
    color: '#666666',
    fontSize: 12,
    fontStyle: 'italic',
    textAlign: 'center',
    padding: 10,
  },
  errorContainer: {
    padding: 20,
    alignItems: 'center',
  },
  errorText: {
    color: '#FF4D4D',
    fontSize: 14,
    textAlign: 'center',
  },
});

export default FirebaseAnalyticsCard;
