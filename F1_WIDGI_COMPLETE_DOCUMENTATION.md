# 🏎️ F1 Widgi - Complete Documentation

## 📋 Table of Contents

1. [Overview](#overview)
2. [In-App Purchase Setup](#in-app-purchase-setup)
3. [Secure Storage System](#secure-storage-system)
4. [Firebase Integration](#firebase-integration)
5. [Push Notifications](#push-notifications)
6. [Testing & Debugging](#testing--debugging)
7. [Production Deployment](#production-deployment)
8. [Troubleshooting](#troubleshooting)
9. [API Reference](#api-reference)

---

## 🎯 Overview

F1 Widgi is a React Native app that provides F1 widgets and features with a premium "Pro" version available through in-app purchases. The app implements a comprehensive security system with encrypted local storage and Firebase integration for purchase management and analytics.

### **Key Features**

- ✅ **In-App Purchases**: One-time purchase for Pro version ($4.99)
- ✅ **Secure Storage**: Encrypted, tamper-proof local storage
- ✅ **Firebase Integration**: Cloud backup and analytics
- ✅ **Cross-Device Support**: Purchase restoration across devices
- ✅ **Real-time Analytics**: Purchase statistics and insights
- ✅ **Debug Tools**: Comprehensive testing and debugging utilities

---

## 💳 In-App Purchase Setup

### **Google Play Console Configuration**

#### 1. Create In-App Products

1. Go to [Google Play Console](https://play.google.com/console)
2. Select your app: `com.widgis.carswidgis`
3. Navigate to **Monetize** > **Products** > **In-app products**
4. Click **Create product**

#### 2. Configure Pro Version Product

**Product Details:**

- **Product ID**: `com.widgis.carswidgis.pro_version`
- **Name**: F1 Widgi Pro
- **Description**: Unlock all premium features and widgets
- **Price**: $4.99 USD (or your preferred price)
- **Status**: Active

#### 3. App Bundle Setup

1. Navigate to **Release** > **Production** (or Internal testing)
2. Upload your signed APK/AAB
3. Ensure the app is published to at least Internal testing track

#### 4. Testing Configuration

1. Go to **Monetize** > **Products** > **In-app products**
2. Add test accounts in **License testing**
3. Add Gmail accounts that will test the purchases

### **Code Implementation**

The following files have been implemented:

- `src/services/iapService.ts` - Main IAP service with purchase logic
- `src/cards/ProButton.tsx` - UI component for purchase button
- `src/screens/HomeScreen.tsx` - Updated to include Pro button
- `src/screens/ProScreen.tsx` - Dedicated Pro features page

### **Testing Steps**

#### 1. Internal Testing

1. Add test accounts to Google Play Console
2. Install app from Internal testing track (not via ADB)
3. Test purchase flow with test accounts
4. Verify purchase restoration works

#### 2. Test Scenarios

- [ ] Purchase pro version successfully
- [ ] Handle purchase cancellation
- [ ] Restore purchases after app reinstall
- [ ] Handle network errors gracefully
- [ ] Verify pro status persistence

### **Common Issues & Solutions**

#### Product Not Found

- Verify product ID matches exactly: `com.widgis.carswidgis.pro_version`
- Ensure product is Active in Play Console
- Check app is uploaded to testing track

#### Purchase Dialog Not Appearing

- Verify Google Play services are updated
- Check device has valid Google account
- Ensure app is properly signed
- Test on different devices

#### Authentication Required

- Use Gmail accounts added as test users
- Install from testing track, not directly via ADB
- Clear Google Play Store cache and data

---

## 🔐 Secure Storage System

### **Overview**

The F1 Widgi app uses a secure, encrypted local storage system to protect purchase data from tampering and unauthorized access. This system ensures that users cannot easily override their pro status by modifying local storage.

### **🛡️ Security Features**

#### 1. **Encryption**

- **XOR Encryption**: Purchase data is encrypted using XOR cipher with a device-specific key
- **Base64 Encoding**: Encrypted data is base64 encoded for safe storage
- **Device-Specific Keys**: Each device has a unique encryption key

#### 2. **Integrity Protection**

- **Hash Verification**: Data integrity is verified using a hash checksum
- **Tamper Detection**: Any modification to stored data is detected
- **Version Control**: Storage format is versioned for future compatibility

#### 3. **Obfuscation**

- **Obfuscated Keys**: Storage keys are not obvious (e.g., `f1w_pro_data_v2`)
- **Encrypted Content**: All sensitive data is encrypted before storage
- **Device Binding**: Data is tied to specific device characteristics

### **📁 File Structure**

- **secureStorage.ts**: Main secure storage implementation
- **testSecureStorage.ts**: Testing utilities
- **iapTestUtils.ts**: IAP testing utilities

### **🔧 Implementation Details**

#### Storage Keys

- **PRO_DATA**: Encrypted purchase data
- **DEVICE_ID**: Device-specific identifier
- **INTEGRITY_HASH**: Data integrity hash

#### Purchase Data Structure

- **isProUser**: Pro status boolean
- **purchaseToken**: Google Play purchase token
- **purchaseDate**: Purchase timestamp
- **deviceId**: Device identifier
- **version**: Storage format version

### **🚀 Usage**

#### Basic Operations

- **storePurchaseData()**: Store encrypted purchase data
- **isProUser()**: Check current pro status
- **getPurchaseToken()**: Retrieve purchase token
- **clearPurchaseData()**: Clear all stored data

#### Integration with IAP Service

The secure storage is automatically integrated with the IAP service:

- **Automatic Integration**: IAP service automatically uses secure storage
- **Seamless Storage**: Purchase data stored securely on successful purchase

### **🧪 Testing**

#### Test Utilities

- **simulatePurchase()**: Test purchase flow
- **quickTest()**: Comprehensive testing
- **testSecureStorageImplementation()**: Validate storage

#### Debug Information

The IAP Debug Card now shows secure storage status:

- **Data Integrity**: Whether stored data is valid
- **Has Data**: Whether purchase data exists
- **Tampered**: Whether data has been modified
- **Device Match**: Whether data matches current device

### **🔒 Security Considerations**

#### What This Protects Against

1. **Simple Tampering**: Users cannot easily modify `AsyncStorage` to get pro access
2. **Data Corruption**: Integrity checks prevent corrupted data from being used
3. **Device Switching**: Data is device-specific (though restore purchases still works)
4. **Reverse Engineering**: Encrypted data is harder to understand

#### What This Does NOT Protect Against

1. **Rooted Devices**: Users with root access can still modify storage
2. **Advanced Reverse Engineering**: Determined attackers can still decrypt data
3. **Server-Side Validation**: This is local storage, not server validation

### **🔄 Migration**

The system automatically migrates from old storage format:
Old storage keys (`is_pro_user`, `purchase_token`) are automatically migrated to the new secure format.

### **📱 Device-Specific Behavior**

#### Same Device

- Data is encrypted with device-specific key
- Integrity checks pass
- Pro status is maintained

#### Different Device

- Data cannot be decrypted (different device key)
- User needs to use "Restore Purchases"
- Google Play validates the purchase

---

## 🔥 Firebase Integration

### **Overview**

The F1 Widgi app integrates with Firebase Realtime Database to store purchase tokens and related data for enhanced security, analytics, and backup purposes.

### **🏗️ Architecture**

#### **Dual Storage System**

- **Local Storage**: Encrypted, device-specific storage for immediate access
- **Firebase Storage**: Cloud backup with analytics and cross-device verification

#### **Data Flow**

Purchase Success → Local Storage (Encrypted) → Firebase Database (Analytics) → Pro Status Active

### **📊 Firebase Database Structure**

- **purchases/**: Main collection for all purchase records
- **purchaseToken**: Unique identifier for each purchase
- **deviceId**: Device-specific identifier
- **timestamp**: Purchase date and time
- **isActive**: Whether purchase is currently active

### **🔧 Implementation Details**

#### **Files Created/Modified**

1. **`src/services/firebasePurchaseService.ts`** - Firebase operations
2. **`src/utils/secureStorage.ts`** - Updated with Firebase integration
3. **`src/services/iapService.ts`** - Added Firebase verification
4. **`src/cards/FirebaseAnalyticsCard.tsx`** - Analytics dashboard
5. **`src/screens/ProScreen.tsx`** - Added analytics display

#### **Key Functions**

##### **Store Purchase Data**

- **storePurchaseInFirebase()**: Store purchase data in Firebase
- **Parameters**: purchaseToken, deviceId, productId, additionalData
- **Returns**: Success status

##### **Verify Purchase**

- **verifyPurchaseInFirebase()**: Check if purchase exists in Firebase
- **Parameters**: purchaseToken
- **Returns**: Purchase data or null

##### **Get Analytics**

- **getPurchaseAnalytics()**: Get comprehensive purchase statistics
- **Returns**: Total purchases, active purchases, platform breakdown

### **📈 Analytics Features**

#### **Real-time Statistics**

- Total purchases count
- Active vs inactive purchases
- Platform breakdown (Android/iOS)
- Recent purchases list

#### **Device-specific Data**

- All purchases for a specific device
- Purchase history with timestamps
- Device-specific analytics

#### **Security Features**

- Cross-device purchase verification
- Purchase token validation
- Inactive purchase cleanup

### **🔒 Security Benefits**

#### **Enhanced Protection**

1. **Cloud Backup**: Purchase data backed up in Firebase
2. **Cross-Device Verification**: Can verify purchases across devices
3. **Fraud Detection**: Detect suspicious purchase patterns
4. **Audit Trail**: Complete purchase history with timestamps

#### **Data Privacy**

- No personal information stored (only device IDs)
- Purchase tokens are the primary identifier
- All data is anonymized for analytics

### **🚀 Usage Examples**

#### **Store Purchase**

- **Automatic Storage**: Purchase data stored automatically on successful purchase
- **Dual Storage**: Data stored both locally (encrypted) and in Firebase
- **Error Handling**: Graceful fallback if Firebase is unavailable

#### **Verify Purchase**

- **Cross-Device Verification**: Verify purchases across different devices
- **Firebase Validation**: Check purchase validity against Firebase records
- **Local Fallback**: Use local storage if Firebase is unavailable

#### **Get Analytics**

- **Real-time Data**: Live statistics from Firebase database
- **Comprehensive Metrics**: Total purchases, active purchases, platform breakdown
- **Device Analytics**: Purchase history and patterns per device

### **📱 Firebase Console**

#### **Viewing Data**

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Select your project: `widgis`
3. Navigate to Realtime Database
4. View the data structure under `purchases/`

#### **Analytics Dashboard**

- **Total Purchases**: Count of all purchase records
- **Active Purchases**: Currently active purchases
- **Platform Distribution**: Android vs iOS breakdown
- **Recent Activity**: Latest purchases with timestamps

### **🛠️ Firebase Rules (Security)**

#### **Recommended Rules**

#### **Public Rules (Current)**

### **🔄 Data Synchronization**

#### **Local-First Approach**

1. **Primary**: Local encrypted storage for immediate access
2. **Backup**: Firebase storage for analytics and verification
3. **Sync**: Firebase data used for cross-device verification

#### **Conflict Resolution**

- Local storage takes precedence for immediate functionality
- Firebase used for additional verification
- No automatic sync conflicts (local is source of truth)

### **📊 Analytics Dashboard**

#### **Real-time Metrics**

- **Current Purchase Status**: Shows if current device has active purchase
- **Overall Statistics**: Total and active purchase counts
- **Platform Breakdown**: Distribution across platforms
- **Device Purchases**: All purchases for current device
- **Recent Purchases**: Latest 5 purchases across all devices

#### **Data Visualization**

- Color-coded status indicators (green = active, red = inactive)
- Formatted timestamps for easy reading
- Truncated purchase tokens for security
- Platform-specific icons and labels

---

## 📱 Push Notifications

### Overview

The F1 Widgi app includes a complete push notification system using Firebase Cloud Messaging (FCM). This allows you to send notifications to users about race updates, driver news, app features, and more.

### Features Implemented

✅ **Firebase Cloud Messaging Integration**

- FCM package installed and configured
- Android permissions added
- Notification service setup

✅ **Notification Management**

- Permission request handling
- FCM token generation and management
- Topic subscription/unsubscription
- Background and foreground message handling

✅ **Debug Interface**

- Notification debug card in Pro screen
- FCM token display
- Permission status monitoring
- Topic subscription controls

### Implementation Status

✅ **Package Installed**: `@react-native-firebase/messaging`
✅ **Android Permissions**: POST_NOTIFICATIONS, WAKE_LOCK, VIBRATE
✅ **FCM Service**: Configured in AndroidManifest.xml

### Components

- **FCM Service**: Handles permissions, tokens, and message processing
- **Notification Context**: Global state management for notifications
- **Debug Card**: Testing interface in Pro screen
- **Integration**: Seamlessly integrated with existing app structure

### Features

- **Permission Management**: Handles Android 13+ notification permissions
- **Token Management**: Generates and manages FCM tokens
- **Topic Subscriptions**: Subscribe/unsubscribe from notification topics
- **Message Handling**: Processes foreground, background, and app-closed notifications
- **Debug Interface**: Easy testing and monitoring in Pro screen
- **Global State**: Manages notification state across the app

### How to Test Push Notifications

1. **Get FCM Token**: Go to Pro tab → Push Notifications section → Copy FCM token
2. **Send Test Notification**:
   - Go to [Firebase Console](https://console.firebase.google.com/) → Messaging
   - Select "Single device" → Paste FCM token
   - Compose notification and send

### Test Scenarios

#### Foreground Notifications

- Keep the app open and send a notification
- You should see an alert dialog

#### Background Notifications

- Minimize the app and send a notification
- You should see a system notification

#### App Closed Notifications

- Close the app completely and send a notification
- Tap the notification to open the app

### Topic Subscriptions

The app automatically subscribes to these topics:

- `f1_widgi_general` - General app notifications
- `f1_widgi_race_updates` - Race-specific updates

#### Testing Topic-Based Notifications

- **Firebase Console**: Select "Topic" instead of "Single device" → Enter topic name
- **App Controls**: Use debug controls in Pro screen to manage subscriptions

### Notification Types

- **Race Updates**: Qualifying results, race schedules, standings
- **Driver News**: Breaking news, announcements, updates
- **App Features**: New features, updates, Pro benefits
- **Custom Data**: Screen navigation, action types, metadata

### Troubleshooting

- **Not Received**: Check device notification settings, verify FCM token, check Firebase Console
- **Permission Issues**: Device Settings → Apps → F1 Widgi → Notifications → Enable
- **Token Issues**: Clear app data, reinstall, generate new token

### Production Considerations

- **Security**: Never expose FCM tokens in client-side code, use server-side validation
- **Performance**: Batch sends, use topics for broad messaging, implement error handling
- **UX**: Respect user preferences, provide clear opt-in/opt-out, use rich notifications

### Next Steps

- **Server Integration**: Backend service for automated notifications
- **Rich Notifications**: Images, action buttons, custom layouts
- **Scheduled Notifications**: Time-based scheduling
- **Analytics**: Track open rates and engagement
- **A/B Testing**: Test different formats and timing

---

## 🧪 Testing & Debugging

### **Test Utilities**

#### **Secure Storage Testing**

#### **IAP Testing**

### **Debug Components**

#### **IAP Debug Card**

Shows real-time IAP status:

- Connection status
- Product information
- Purchase history
- Secure storage integrity

#### **Firebase Analytics Card**

Displays Firebase analytics:

- Purchase statistics
- Device-specific data
- Recent activity
- Platform breakdown

### **Testing Scenarios**

#### **Basic Functionality**

1. **App Launch**: Verify no pro status by default
2. **Purchase Flow**: Test complete purchase process
3. **Pro Status**: Verify UI updates after purchase
4. **Restore Purchases**: Test restoration functionality

#### **Edge Cases**

1. **Network Errors**: Test offline scenarios
2. **Purchase Cancellation**: Handle user cancellation
3. **Data Corruption**: Test with corrupted storage
4. **Device Switching**: Test cross-device scenarios

#### **Security Testing**

1. **Tamper Detection**: Try to modify storage
2. **Encryption**: Verify data is encrypted
3. **Integrity**: Test hash validation
4. **Device Binding**: Test on different devices

---

## 🚀 Production Deployment

### **Pre-Production Checklist**

#### **Google Play Console**

- [ ] Product created and active in Play Console
- [ ] App uploaded to Internal testing track
- [ ] Test accounts configured
- [ ] Purchase flow tested thoroughly
- [ ] Error handling verified
- [ ] Pro features properly gated
- [ ] Purchase restoration working

#### **Code Review**

- [ ] All debug code removed
- [ ] Error handling implemented
- [ ] Security measures in place
- [ ] Performance optimized
- [ ] Analytics working
- [ ] Firebase rules configured

#### **Security Review**

- [ ] Secure storage implemented
- [ ] Firebase authentication enabled
- [ ] Purchase validation server-side
- [ ] No hardcoded secrets
- [ ] Proper error logging

### **Production Configuration**

#### **Firebase Security Rules**

#### **Environment Variables**

### **Monitoring & Analytics**

#### **Firebase Analytics**

- Monitor purchase success rates
- Track user engagement
- Monitor error rates
- Analyze user behavior

#### **Crashlytics**

- Monitor app crashes
- Track purchase-related errors
- Monitor performance issues
- User feedback collection

---

## 🛠️ Troubleshooting

### **Common Issues**

#### **Purchase Issues**

1. **Product Not Found**

   - Verify product ID matches exactly
   - Ensure product is Active in Play Console
   - Check app is uploaded to testing track

2. **Purchase Dialog Not Appearing**

   - Verify Google Play services are updated
   - Check device has valid Google account
   - Ensure app is properly signed
   - Test on different devices

3. **Authentication Required**
   - Use Gmail accounts added as test users
   - Install from testing track, not directly via ADB
   - Clear Google Play Store cache and data

#### **Storage Issues**

1. **Data Integrity Failed**

   - Data may have been tampered with
   - Clear storage and restore purchases

2. **Device Mismatch**

   - User switched devices
   - Use "Restore Purchases" button

3. **Decryption Failed**
   - Corrupted or invalid data
   - Clear storage and restore purchases

#### **Firebase Issues**

1. **No Data in Firebase**

   - Check network connection
   - Verify Firebase rules
   - Check Firebase configuration

2. **Analytics Not Loading**
   - Verify Firebase configuration
   - Check network connectivity
   - Review error logs

### **Debug Commands**

### **Log Analysis**

#### **Key Log Messages**

- `IAP Service: Connected: true` - IAP service initialized
- `Purchase simulation result:` - Test purchase completed
- `✅ Purchase stored in Firebase successfully` - Firebase storage working
- `🔘 ProButton (home): Pro status changed:` - UI updates working

#### **Error Patterns**

- `Product not found` - Product configuration issue
- `Purchase failed` - Google Play service issue
- `Firebase error` - Network or configuration issue
- `Storage integrity failed` - Data corruption issue

---

## 📚 API Reference

### **IAP Service**

### **Secure Storage**

### **Firebase Service**

### **Test Utilities**

---

## 🎯 Benefits Summary

### **Security**

✅ **Encrypted Storage**: Local data is encrypted and tamper-proof  
✅ **Firebase Backup**: Cloud backup prevents data loss  
✅ **Cross-Device Verification**: Verify purchases across devices  
✅ **Integrity Checks**: Detect data tampering and corruption

### **Analytics**

✅ **Real-time Statistics**: Live purchase metrics and insights  
✅ **User Behavior**: Track purchase patterns and trends  
✅ **Platform Analytics**: Android/iOS breakdown and insights  
✅ **Audit Trail**: Complete purchase history with timestamps

### **User Experience**

✅ **Seamless Purchases**: Smooth in-app purchase flow  
✅ **Restore Purchases**: Easy restoration across devices  
✅ **Pro Features**: Clear indication of premium status  
✅ **Error Handling**: Graceful handling of edge cases

### **Development**

✅ **Debug Tools**: Comprehensive testing and debugging utilities  
✅ **Modular Design**: Clean, maintainable code structure  
✅ **Type Safety**: Full TypeScript implementation  
✅ **Documentation**: Complete documentation and examples

---

## 📞 Support

### **Getting Help**

1. **Check Documentation**: Review this complete guide
2. **Debug Tools**: Use built-in debug components
3. **Console Logs**: Check for error messages
4. **Firebase Console**: Verify data storage
5. **Google Play Console**: Check product configuration

### **Common Solutions**

- **Clear Storage**: Use "Clear Pro Data" button for testing
- **Restore Purchases**: Use "Restore Purchases" for cross-device
- **Check Network**: Ensure internet connectivity for Firebase
- **Verify Configuration**: Check all service configurations

### **Resources**

- [React Native IAP Documentation](https://github.com/dooboolab/react-native-iap)
- [Firebase Realtime Database](https://firebase.google.com/docs/database)
- [Google Play Console](https://play.google.com/console)
- [React Native Documentation](https://reactnative.dev/)

---

**The F1 Widgi app now provides a robust, secure, and feature-rich in-app purchase system with comprehensive analytics and debugging capabilities! 🏎️✨**
