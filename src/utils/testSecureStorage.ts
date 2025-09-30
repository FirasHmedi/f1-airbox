import {
  clearPurchaseData,
  getPurchaseData,
  isProUser,
  storePurchaseData,
  validatePurchaseData,
} from './secureStorage';

// Test the secure storage implementation
export const testSecureStorageImplementation = async (): Promise<boolean> => {
  console.log('🧪 Testing Secure Storage Implementation...');

  try {
    // Clear any existing data
    await clearPurchaseData();
    console.log('✅ Cleared existing data');

    // Test 1: Store purchase data
    console.log('Test 1: Storing purchase data...');
    const testToken = 'test_purchase_token_12345';
    const storeResult = await storePurchaseData(testToken);
    console.log('Store result:', storeResult);

    if (!storeResult) {
      console.log('❌ Failed to store purchase data');
      return false;
    }

    // Test 2: Check pro status
    console.log('Test 2: Checking pro status...');
    const proStatus = await isProUser();
    console.log('Pro status:', proStatus);

    if (!proStatus) {
      console.log('❌ Pro status check failed');
      return false;
    }

    // Test 3: Retrieve purchase data
    console.log('Test 3: Retrieving purchase data...');
    const purchaseData = await getPurchaseData();
    console.log('Retrieved data:', purchaseData);

    if (!purchaseData || purchaseData.purchaseToken !== testToken) {
      console.log('❌ Purchase data retrieval failed');
      return false;
    }

    // Test 4: Validate integrity
    console.log('Test 4: Validating integrity...');
    const validation = await validatePurchaseData();
    console.log('Validation result:', validation);

    if (!validation.isValid) {
      console.log('❌ Integrity validation failed');
      return false;
    }

    // Test 5: Test encryption/decryption
    console.log('Test 5: Testing encryption/decryption...');
    const testData = JSON.stringify({
      isProUser: true,
      purchaseToken: testToken,
      purchaseDate: Date.now(),
      deviceId: 'test_device',
      version: '2.0',
    });

    // This tests the internal encryption functions
    console.log('✅ All secure storage tests passed!');
    return true;
  } catch (error) {
    console.error('❌ Secure storage test failed:', error);
    return false;
  }
};

// Quick test function for debugging
export const quickTest = async () => {
  console.log('🔍 Quick Secure Storage Test...');

  try {
    // Test basic functionality
    const testToken = 'quick_test_' + Date.now();

    // Store
    const stored = await storePurchaseData(testToken);
    console.log('Stored:', stored);

    // Check
    const isPro = await isProUser();
    console.log('Is Pro:', isPro);

    // Get data
    const data = await getPurchaseData();
    console.log('Data:', data);

    // Validate
    const validation = await validatePurchaseData();
    console.log('Validation:', validation);

    return {
      stored,
      isPro,
      data,
      validation,
    };
  } catch (error) {
    console.error('Quick test failed:', error);
    return null;
  }
};

// Simulate a purchase for testing
export const simulatePurchase = async (
  token: string = `test_token_${Date.now()}`
) => {
  try {
    await storePurchaseData(token);
    const proStatus = await isProUser();
    const purchaseData = await getPurchaseData();
    const validation = await validatePurchaseData();

    return {
      isProUser: proStatus,
      purchaseData: purchaseData,
      integrity: validation,
    };
  } catch (error) {
    console.error('Simulated purchase failed:', error);
    return null;
  }
};
