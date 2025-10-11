# AdMob Setup Guide for Airbox

This guide will help you complete the AdMob setup for your Airbox app, including the app-ads.txt file configuration.

## ✅ Completed Setup

### 1. AdMob SDK Integration

- ✅ Installed `react-native-google-mobile-ads` package
- ✅ Added AdMob dependencies to Android `build.gradle`
- ✅ Added AdMob App ID to Android `AndroidManifest.xml`
- ✅ Added AdMob App ID to iOS `Info.plist`
- ✅ Created AdMob service (`src/services/adMobService.ts`)
- ✅ Created ad components (`AdBanner`, `AdInterstitial`, `AdRewarded`)
- ✅ Created Ad context for app-wide ad management
- ✅ Integrated AdProvider into main App.tsx
- ✅ Added banner ad to HomeScreen

### 2. Website Setup

- ✅ Updated website with proper developer information
- ✅ Created `app-ads.txt` file in public directory
- ✅ Added developer contact information

## 🔧 Next Steps Required

### 1. Get Your AdMob Account & App IDs

1. **Create AdMob Account:**

   - Go to [AdMob Console](https://admob.google.com)
   - Sign in with your Google account
   - Create a new AdMob account if you don't have one

2. **Add Your App:**

   - Click "Apps" in the sidebar
   - Click "Add app"
   - Select "Add your app manually"
   - Enter app details:
     - **App name:** Airbox
     - **Platform:** Android & iOS
     - **Package name:** `com.widgis.carswidgis` (Android)
     - **Bundle ID:** Check your iOS project settings

3. **Get Your App IDs:**
   - Copy your Android App ID (format: `ca-app-pub-XXXXXXXXXXXXXXXX~XXXXXXXXXX`)
   - Copy your iOS App ID (format: `ca-app-pub-XXXXXXXXXXXXXXXX~XXXXXXXXXX`)

### 2. Update App IDs in Code

Replace the test App IDs in these files:

**Android (`android/app/src/main/AndroidManifest.xml`):**

```xml
<meta-data
    android:name="com.google.android.gms.ads.APPLICATION_ID"
    android:value="YOUR_ANDROID_APP_ID_HERE"/>
```

**iOS (`ios/f1widgi/Info.plist`):**

```xml
<key>GADApplicationIdentifier</key>
<string>YOUR_IOS_APP_ID_HERE</string>
```

**AdMob Service (`src/services/adMobService.ts`):**

```typescript
const ADMOB_CONFIG = {
  androidAppId: 'YOUR_ANDROID_APP_ID_HERE',
  iosAppId: 'YOUR_IOS_APP_ID_HERE',
  // ... rest of config
};
```

### 3. Create Ad Units

1. **In AdMob Console:**

   - Go to "Apps" → Select your app
   - Click "Add ad unit"
   - Create these ad units:
     - **Banner Ad Unit** (for banner ads)
     - **Interstitial Ad Unit** (for full-screen ads)
     - **Rewarded Ad Unit** (for rewarded video ads)

2. **Update Ad Unit IDs:**
   - Copy your ad unit IDs
   - Update `src/services/adMobService.ts`:
   ```typescript
   const PRODUCTION_AD_UNITS = {
     bannerAdUnitId: 'YOUR_BANNER_AD_UNIT_ID',
     interstitialAdUnitId: 'YOUR_INTERSTITIAL_AD_UNIT_ID',
     rewardedAdUnitId: 'YOUR_REWARDED_AD_UNIT_ID',
   };
   ```

### 4. Update app-ads.txt File

1. **Get Your Publisher ID:**

   - In AdMob Console, go to "Account" → "Account information"
   - Copy your Publisher ID (format: `pub-XXXXXXXXXXXXXXXX`)

2. **Update `public/app-ads.txt`:**

   ```
   # app-ads.txt file for Airbox app
   # This file is used by AdMob to verify app ownership

   # Google AdMob (Replace with your actual publisher ID)
   google.com, YOUR_PUBLISHER_ID_HERE, DIRECT, f08c47fec0942fa0
   ```

### 5. Deploy Your Website

1. **Deploy to Firebase Hosting:**

   ```bash
   firebase deploy --only hosting
   ```

2. **Verify app-ads.txt is accessible:**
   - Visit: `https://f1widgi.web.app/app-ads.txt`
   - Ensure the file loads correctly

### 6. Update App Store Listings

#### Google Play Store:

1. Go to [Google Play Console](https://play.google.com/console)
2. Select your app
3. Go to "Store presence" → "Store settings"
4. Add your developer website: `https://f1widgi.web.app`
5. Save changes

#### Apple App Store:

1. Go to [App Store Connect](https://appstoreconnect.apple.com)
2. Select your app
3. Go to "App Information"
4. Add your marketing URL: `https://f1widgi.web.app`
5. Save changes

### 7. Test Your Implementation

1. **Build and test your app:**

   ```bash
   # Android
   npx react-native run-android

   # iOS
   npx react-native run-ios
   ```

2. **Verify ads are working:**

   - Check console logs for ad loading messages
   - Ensure banner ads appear on HomeScreen
   - Test in both debug and release modes

3. **Test app-ads.txt verification:**
   - Wait 24 hours after deployment
   - Check AdMob Console → Apps → app-ads.txt tab
   - Verify status shows "Verified"

## 🚀 Production Checklist

- [ ] Replace all test App IDs with production IDs
- [ ] Replace all test Ad Unit IDs with production IDs
- [ ] Update app-ads.txt with your Publisher ID
- [ ] Deploy website with app-ads.txt
- [ ] Update app store listings with website URL
- [ ] Test ads in release build
- [ ] Verify app-ads.txt status in AdMob Console
- [ ] Monitor ad performance and revenue

## 📱 Ad Implementation Examples

### Banner Ad

```tsx
import { useAd } from '../contexts/AdContext';
import AdBanner from '../components/AdBanner';

const MyComponent = () => {
  const { isAdMobReady, showBannerAd } = useAd();

  return (
    <View>
      {isAdMobReady && showBannerAd && (
        <AdBanner
          onAdLoaded={() => console.log('Banner loaded')}
          onAdFailedToLoad={error => console.log('Banner failed:', error)}
        />
      )}
    </View>
  );
};
```

### Interstitial Ad

```tsx
import AdInterstitial from '../components/AdInterstitial';

const MyComponent = () => {
  const interstitialRef = useRef(null);

  const showInterstitial = async () => {
    if (interstitialRef.current) {
      await interstitialRef.current.showAd();
    }
  };

  return (
    <View>
      <AdInterstitial
        ref={interstitialRef}
        onAdClosed={() => console.log('Interstitial closed')}
      />
      <Button title="Show Ad" onPress={showInterstitial} />
    </View>
  );
};
```

## 🔍 Troubleshooting

### Common Issues:

1. **Ads not showing:**

   - Check if you're using test or production IDs
   - Verify AdMob initialization
   - Check console logs for errors

2. **app-ads.txt not verified:**

   - Ensure file is accessible at `https://f1widgi.web.app/app-ads.txt`
   - Wait 24 hours for AdMob to crawl
   - Check file format is correct

3. **Build errors:**
   - Clean and rebuild: `npx react-native clean`
   - Check all dependencies are installed
   - Verify platform-specific configurations

## 📞 Support

If you encounter issues:

1. Check the [AdMob Documentation](https://developers.google.com/admob)
2. Review console logs for specific error messages
3. Test with AdMob test IDs first
4. Contact AdMob support if needed

---

**Note:** This setup uses test AdMob IDs by default. Replace them with your production IDs before releasing to app stores.
