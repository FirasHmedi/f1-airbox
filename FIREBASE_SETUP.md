# Firebase Hosting Setup

This project is now configured to deploy to Firebase Hosting instead of GitHub Pages.

## Setup Steps

### 1. Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Create a project" or "Add project"
3. Name your project (e.g., "f1-widgi" or "pitlane-widgets")
4. Follow the setup wizard

### 2. Enable Hosting

1. In your Firebase project, go to "Hosting" in the left sidebar
2. Click "Get started"
3. Follow the setup instructions

### 3. Get Firebase Token

1. Run: `firebase login:ci`
2. Copy the generated token
3. Add it as a GitHub secret:
   - Go to your repository settings
   - Click "Secrets and variables" → "Actions"
   - Add new secret: `FIREBASE_TOKEN` with your token value

### 4. Update Project ID

1. Edit `.firebaserc` file
2. Replace `"f1-widgi"` with your actual Firebase project ID

## Your Site URL

Once deployed, your site will be available at:
`https://YOUR_PROJECT_ID.web.app`

## Manual Deployment

To deploy manually:

```bash
firebase deploy --only hosting
```

## Automatic Deployment

The GitHub workflow will automatically deploy when you push changes to:

- `public/` folder
- `firebase.json`
- `.firebaserc`

## Benefits of Firebase Hosting

- ✅ Clean URL without username
- ✅ Free hosting
- ✅ Automatic HTTPS
- ✅ Global CDN
- ✅ Easy custom domain setup
- ✅ Fast deployment
