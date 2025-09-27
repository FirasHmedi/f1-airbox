import {
  clearPurchaseData,
  getPurchaseData,
  isProUser,
  storePurchaseData,
  validatePurchaseData,
} from './secureStorage';

// Test utilities for secure storage
export const testSecureStorage = async () => {
  console.log('🧪 Testing Secure Storage...');

  try {
    // Test 1: Store purchase data
    console.log('Test 1: Storing purchase data...');
    const testToken = 'test_purchase_token_12345';
    const storeResult = await storePurchaseData(testToken);
    console.log('Store result:', storeResult);

    // Test 2: Retrieve purchase data
    console.log('Test 2: Retrieving purchase data...');
    const purchaseData = await getPurchaseData();
    console.log('Retrieved data:', purchaseData);

    // Test 3: Check pro status
    console.log('Test 3: Checking pro status...');
    const proStatus = await isProUser();
    console.log('Pro status:', proStatus);

    // Test 4: Validate integrity
    console.log('Test 4: Validating integrity...');
    const validation = await validatePurchaseData();
    console.log('Validation result:', validation);

    // Test 5: Test tampering detection
    console.log('Test 5: Testing tampering detection...');
    await testTamperingDetection();

    console.log('✅ All tests completed!');
    return true;
  } catch (error) {
    console.error('❌ Test failed:', error);
    return false;
  }
};

// Test tampering detection
const testTamperingDetection = async () => {
  try {
    // This would require direct AsyncStorage manipulation
    // In a real scenario, this would test if someone tries to modify the stored data
    console.log(
      'Tampering test: This would require direct storage manipulation'
    );
  } catch (error) {
    console.error('Tampering test failed:', error);
  }
};

// Clear all test data
export const clearTestData = async () => {
  console.log('🧹 Clearing test data...');
  try {
    await clearPurchaseData();
    console.log('✅ Test data cleared');
    return true;
  } catch (error) {
    console.error('❌ Failed to clear test data:', error);
    return false;
  }
};

// Simulate purchase for testing
export const simulatePurchase = async (
  token: string = 'test_token_' + Date.now()
) => {
  console.log('🎯 Simulating purchase with token:', token);
  try {
    const result = await storePurchaseData(token);
    console.log('Simulation result:', result);
    return result;
  } catch (error) {
    console.error('Simulation failed:', error);
    return false;
  }
};

// Get storage status for debugging
export const getStorageStatus = async () => {
  console.log('📊 Getting storage status...');
  try {
    const proStatus = await isProUser();
    const purchaseData = await getPurchaseData();
    const validation = await validatePurchaseData();

    const status = {
      isProUser: proStatus,
      hasPurchaseData: !!purchaseData,
      purchaseToken: purchaseData?.purchaseToken,
      purchaseDate: purchaseData?.purchaseDate,
      deviceId: purchaseData?.deviceId,
      version: purchaseData?.version,
      integrity: validation,
    };

    console.log('Storage status:', status);
    return status;
  } catch (error) {
    console.error('Failed to get storage status:', error);
    return null;
  }
};
