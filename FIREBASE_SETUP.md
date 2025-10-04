# Firebase Setup

## Quick Setup

1. **Create Firebase Project**

   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Create project named "f1-widgi"

2. **Enable Hosting**

   - Go to Hosting in Firebase Console
   - Click "Get started"

3. **Add GitHub Secret**

   - Run: `firebase login:ci`
   - Add token as `FIREBASE_TOKEN` in GitHub Secrets

4. **Update Project ID**
   - Update `firebase.json` with your project ID

## Database Setup

Add `price` field to Realtime Database root:

```json
{
  "price": 1.99
}
```
