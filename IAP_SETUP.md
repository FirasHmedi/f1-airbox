# In-App Purchase Setup Guide

This guide will help you set up in-app purchases for the F1 Widgi Android app.

## Google Play Console Configuration

### 1. Create In-App Products

1. Go to [Google Play Console](https://play.google.com/console)
2. Select your app: `com.widgis.carswidgis`
3. Navigate to **Monetize** > **Products** > **In-app products**
4. Click **Create product**

### 2. Configure Pro Version Product

**Product Details:**

- **Product ID**: `com.widgis.carswidgis.pro_version`
- **Name**: F1 Widgi Pro
- **Description**: Unlock all premium features and widgets
- **Price**: $4.99 USD (or your preferred price)
- **Status**: Active

### 3. App Bundle Setup

1. Navigate to **Release** > **Production** (or Internal testing)
2. Upload your signed APK/AAB
3. Ensure the app is published to at least Internal testing track

### 4. Testing Configuration

1. Go to **Monetize** > **Products** > **In-app products**
2. Add test accounts in **License testing**
3. Add Gmail accounts that will test the purchases

## Code Implementation

The following files have been implemented:

- `src/services/iapService.ts` - Main IAP service with purchase logic
- `src/cards/ProButton.tsx` - UI component for purchase button
- `src/screens/HomeScreen.tsx` - Updated to include Pro button

## Testing Steps

### 1. Internal Testing

1. Add test accounts to Google Play Console
2. Install app from Internal testing track (not via ADB)
3. Test purchase flow with test accounts
4. Verify purchase restoration works

### 2. Test Scenarios

- [ ] Purchase pro version successfully
- [ ] Handle purchase cancellation
- [ ] Restore purchases after app reinstall
- [ ] Handle network errors gracefully
- [ ] Verify pro status persistence

## Common Issues & Solutions

### Product Not Found

- Verify product ID matches exactly: `com.widgis.carswidgis.pro_version`
- Ensure product is Active in Play Console
- Check app is uploaded to testing track

### Purchase Dialog Not Appearing

- Verify Google Play services are updated
- Check device has valid Google account
- Ensure app is properly signed
- Test on different devices

### Authentication Required

- Use Gmail accounts added as test users
- Install from testing track, not directly via ADB
- Clear Google Play Store cache and data

## Production Checklist

- [ ] Product created and active in Play Console
- [ ] App uploaded to Internal testing track
- [ ] Test accounts configured
- [ ] Purchase flow tested thoroughly
- [ ] Error handling verified
- [ ] Pro features properly gated
- [ ] Purchase restoration working

## Security Notes

- Never hardcode product IDs in production
- Always validate purchases server-side for production
- Store purchase tokens securely
- Implement proper receipt validation

## Support

For issues with react-native-iap, refer to:

- [Official Documentation](https://github.com/dooboolab/react-native-iap)
- [Android Setup Guide](https://github.com/dooboolab/react-native-iap#android)
