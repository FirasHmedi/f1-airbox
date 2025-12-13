import React, { useEffect, useState } from 'react';
import {
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useIAP } from '../contexts/IAPContext';
import { validatePurchaseData } from '../utils/secureStorage';

const IAPDebugCard: React.FC = () => {
  const {
    connected,
    isProUser,
    isLoading,
    error,
    restorePurchases,
    purchaseProVersion,
    clearProData,
  } = useIAP();

  const [integrityStatus, setIntegrityStatus] = useState<{
    isValid: boolean;
    hasData: boolean;
    isTampered: boolean;
    deviceMatch: boolean;
  } | null>(null);

  useEffect(() => {
    const checkIntegrity = async () => {
      try {
        const validation = await validatePurchaseData();
        setIntegrityStatus({
          isValid: validation.isValid,
          hasData: validation.hasData,
          isTampered: validation.isTampered,
          deviceMatch: validation.deviceMatch,
        });
      } catch (validationError) {
        console.error(
          'Failed to validate purchase integrity:',
          validationError
        );
        setIntegrityStatus({
          isValid: false,
          hasData: false,
          isTampered: true,
          deviceMatch: false,
        });
      }
    };
    checkIntegrity();
  }, [isProUser]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>IAP Debug Info</Text>

      <View style={styles.infoRow}>
        <Text style={styles.label}>Platform:</Text>
        <Text style={styles.value}>{Platform.OS}</Text>
      </View>

      <View style={styles.infoRow}>
        <Text style={styles.label}>Connected:</Text>
        <Text style={[styles.value, connected ? styles.success : styles.error]}>
          {connected ? 'Yes' : 'No'}
        </Text>
      </View>

      <View style={styles.infoRow}>
        <Text style={styles.label}>Loading:</Text>
        <Text style={styles.value}>{isLoading ? 'Yes' : 'No'}</Text>
      </View>

      <View style={styles.infoRow}>
        <Text style={styles.label}>Pro User:</Text>
        <Text style={[styles.value, isProUser ? styles.success : styles.error]}>
          {isProUser ? 'Yes' : 'No'}
        </Text>
      </View>

      <View style={styles.infoRow}>
        <Text style={styles.label}>IAP Status:</Text>
        <Text style={styles.value}>
          {connected ? 'Connected to Store' : 'Not Connected'}
        </Text>
      </View>

      {error && (
        <View style={styles.infoRow}>
          <Text style={styles.label}>Error:</Text>
          <Text style={[styles.value, styles.error]}>{error}</Text>
        </View>
      )}

      {/* Secure Storage Status */}
      <View style={styles.sectionDivider} />
      <Text style={styles.sectionTitle}>Secure Storage</Text>

      <View style={styles.infoRow}>
        <Text style={styles.label}>Data Integrity:</Text>
        <Text
          style={[
            styles.value,
            integrityStatus?.isValid ? styles.success : styles.error,
          ]}
        >
          {integrityStatus?.isValid ? 'Valid' : 'Invalid'}
        </Text>
      </View>

      <View style={styles.infoRow}>
        <Text style={styles.label}>Has Data:</Text>
        <Text style={styles.value}>
          {integrityStatus?.hasData ? 'Yes' : 'No'}
        </Text>
      </View>

      <View style={styles.infoRow}>
        <Text style={styles.label}>Tampered:</Text>
        <Text
          style={[
            styles.value,
            integrityStatus?.isTampered ? styles.error : styles.success,
          ]}
        >
          {integrityStatus?.isTampered ? 'Yes' : 'No'}
        </Text>
      </View>

      <View style={styles.infoRow}>
        <Text style={styles.label}>Device Match:</Text>
        <Text
          style={[
            styles.value,
            integrityStatus?.deviceMatch ? styles.success : styles.warning,
          ]}
        >
          {integrityStatus?.deviceMatch ? 'Yes' : 'No'}
        </Text>
      </View>

      <View style={styles.noteContainer}>
        <Text style={styles.note}>
          Note: IAP requires Google Play Services and may not work on emulators
          without Google Play.
        </Text>
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.button, styles.restoreButton]}
          onPress={async () => {
            try {
              const result = await restorePurchases();
              console.log('Restore result:', result);
            } catch (error) {
              console.error('Restore error:', error);
            }
          }}
          disabled={isLoading}
        >
          <Text style={styles.buttonText}>
            {isLoading ? 'Restoring...' : 'Test Restore Purchases'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.purchaseButton]}
          onPress={purchaseProVersion}
          disabled={isLoading || isProUser}
        >
          <Text style={styles.buttonText}>
            {isLoading ? 'Processing...' : 'Test Purchase Pro'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.clearButton]}
          onPress={clearProData}
          disabled={isLoading || !isProUser}
        >
          <Text style={styles.buttonText}>
            {isLoading ? 'Clearing...' : 'Clear Pro Data'}
          </Text>
        </TouchableOpacity>
      </View>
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
  title: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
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
    color: '#E10600',
  },
  error: {
    color: '#E10600',
  },
  warning: {
    color: '#FFE66D',
    fontWeight: 'bold',
  },
  sectionDivider: {
    height: 1,
    backgroundColor: '#333',
    marginVertical: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 10,
    textAlign: 'center',
  },
  noteContainer: {
    marginTop: 15,
    padding: 10,
    backgroundColor: '#2a2a2a',
    borderRadius: 8,
  },
  note: {
    color: '#AAAAAA',
    fontSize: 12,
    fontStyle: 'italic',
    textAlign: 'center',
  },
  buttonContainer: {
    marginTop: 15,
    gap: 10,
  },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  restoreButton: {
    backgroundColor: '#FFD700',
  },
  purchaseButton: {
    backgroundColor: '#E10600',
  },
  clearButton: {
    backgroundColor: '#FF9800',
  },
});

export default IAPDebugCard;
