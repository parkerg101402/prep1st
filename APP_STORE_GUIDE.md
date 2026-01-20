# App Store & Google Play Submission Guide

## Prerequisites

### 1. Developer Accounts
- **Apple App Store:** $99/year - https://developer.apple.com/
- **Google Play:** $25 one-time - https://play.google.com/console/

### 2. Required Assets

#### App Icons
- **iOS:** 1024x1024px PNG (no transparency)
- **Android:** 
  - Foreground: 1024x1024px PNG
  - Background: 1024x1024px PNG
  - Monochrome: 1024x1024px PNG (optional)

#### Screenshots
- **iOS:** 
  - iPhone 6.7" (iPhone 14 Pro Max): 1290x2796px
  - iPhone 6.5" (iPhone 11 Pro Max): 1242x2688px
  - iPad Pro 12.9": 2048x2732px
- **Android:**
  - Phone: 1080x1920px minimum
  - Tablet: 1200x1920px minimum
  - At least 2 screenshots required

#### App Store Listing
- App name (30 characters)
- Subtitle (30 characters) - iOS only
- Description (4000 characters)
- Keywords (100 characters) - iOS only
- Privacy Policy URL (required)
- Support URL
- Marketing URL (optional)

## Step-by-Step Process

### Phase 1: Prepare App Configuration

1. **Update app.json** (already configured)
2. **Set up EAS Build:**
   ```bash
   npm install -g eas-cli
   eas login
   eas build:configure
   ```

3. **Create eas.json:**
   ```json
   {
     "build": {
       "production": {
         "ios": {
           "bundleIdentifier": "com.prep1st.satstudy"
         },
         "android": {
           "package": "com.prep1st.satstudy"
         }
       }
     },
     "submit": {
       "production": {}
     }
   }
   ```

### Phase 2: Build Production Apps

1. **Build iOS:**
   ```bash
   eas build --platform ios --profile production
   ```
   - This will create an .ipa file
   - Takes 15-30 minutes

2. **Build Android:**
   ```bash
   eas build --platform android --profile production
   ```
   - This will create an .aab file
   - Takes 10-20 minutes

### Phase 3: Apple App Store Submission

1. **App Store Connect Setup:**
   - Go to https://appstoreconnect.apple.com/
   - Create new app
   - Fill in app information
   - Upload screenshots and metadata

2. **Submit Build:**
   ```bash
   eas submit --platform ios
   ```
   - Or manually upload via App Store Connect

3. **App Review:**
   - Submit for review
   - Typically takes 24-48 hours
   - May require additional information

### Phase 4: Google Play Submission

1. **Google Play Console Setup:**
   - Go to https://play.google.com/console/
   - Create new app
   - Fill in store listing
   - Upload screenshots and graphics

2. **Submit Build:**
   ```bash
   eas submit --platform android
   ```
   - Or manually upload via Play Console

3. **App Review:**
   - Submit for review
   - Typically takes 2-7 days
   - May require additional information

## Required Documents

### Privacy Policy
Required for both stores. Must include:
- What data you collect
- How you use the data
- Third-party services used
- User rights

You can generate one at:
- https://www.privacypolicygenerator.info/
- https://www.privacypolicies.com/

### Terms of Service (Optional but Recommended)
- User responsibilities
- App usage rules
- Liability limitations

## Common Issues & Solutions

### iOS Issues
- **Missing App Icons:** Ensure 1024x1024 icon exists
- **Missing Privacy Policy:** Required for all apps
- **Rejected for Guidelines:** Review App Store Review Guidelines

### Android Issues
- **Missing Privacy Policy:** Required if app collects data
- **Target API Level:** Must target recent Android version
- **Permissions:** Only request necessary permissions

## Post-Launch

1. **Monitor Reviews:** Respond to user feedback
2. **Update Regularly:** Fix bugs and add features
3. **Analytics:** Track app performance
4. **Marketing:** Promote your app

