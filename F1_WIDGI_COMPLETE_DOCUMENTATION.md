# F1 Widgi - App Documentation

## Overview

F1 Widgi is a React Native app that provides F1 widgets with a premium "Pro" version available through in-app purchases.

### Key Features

- ✅ **In-App Purchases**: One-time purchase for Pro version ($1.99)
- ✅ **Secure Storage**: Encrypted local storage
- ✅ **Firebase Integration**: Cloud backup and analytics
- ✅ **Cross-Device Support**: Purchase restoration across devices

## Setup

### Google Play Console

1. Create in-app product with ID: `pro_version`
2. Set price to $1.99 USD
3. Publish the product

### Firebase

1. Set up Firebase project
2. Add `price` field to Realtime Database root
3. Configure Firebase App Distribution for testing

## Testing

- **IAP Testing**: Use real Android device (not emulator)
- **Test Account**: Add testers to Google Play Console
- **Debug**: Check console logs for detailed error information

## Troubleshooting

### Common Issues

- **"No purchase data received"**: Test on real device, not emulator
- **Pricing not loading**: Check Firebase Realtime Database has `price` field
- **Purchase not working**: Verify Google Play Console setup

### Debug Commands

```bash
# Check logs
npx react-native log-android

# Clear app data
adb shell pm clear com.widgis.carswidgis
```
