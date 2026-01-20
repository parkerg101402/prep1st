# Backend Setup Guide

## Option 1: Firebase (Recommended for Expo)

### Step 1: Create Firebase Project
1. Go to https://console.firebase.google.com/
2. Click "Add project"
3. Name it "Prep1st SAT Study" (or your preferred name)
4. Enable Google Analytics (optional)
5. Create project

### Step 2: Add Apps to Firebase
1. **iOS App:**
   - Click iOS icon
   - Bundle ID: `com.prep1st.satstudy` (or your choice)
   - Register app
   - Download `GoogleService-Info.plist`
   - Place in `ios/` directory (when you create iOS build)

2. **Android App:**
   - Click Android icon
   - Package name: `com.prep1st.satstudy` (must match iOS bundle ID)
   - Register app
   - Download `google-services.json`
   - Place in `android/app/` directory (when you create Android build)

### Step 3: Enable Firebase Services
1. **Authentication:**
   - Go to Authentication > Sign-in method
   - Enable "Email/Password"
   - Enable "Email link (passwordless sign-in)" if desired

2. **Firestore Database:**
   - Go to Firestore Database
   - Create database
   - Start in production mode
   - Set location (choose closest to your users)

3. **Storage:**
   - Go to Storage
   - Get started
   - Start in production mode
   - Set location (same as Firestore)

### Step 4: Set Up Security Rules

**Firestore Rules:**
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users collection
    match /users/{userId} {
      allow read: if request.auth != null && (request.auth.uid == userId || get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'instructor');
      allow write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Study logs collection
    match /studyLogs/{logId} {
      allow read: if request.auth != null && (
        resource.data.studentId == request.auth.uid ||
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'instructor'
      );
      allow create: if request.auth != null && request.auth.uid == request.resource.data.studentId;
      allow update, delete: if request.auth != null && (
        resource.data.studentId == request.auth.uid ||
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'instructor'
      );
    }
    
    // Classes collection
    match /classes/{classId} {
      allow read: if request.auth != null && (
        resource.data.instructorId == request.auth.uid ||
        resource.data.studentIds.hasAny([request.auth.uid])
      );
      allow create: if request.auth != null && request.auth.uid == request.resource.data.instructorId;
      allow update: if request.auth != null && (
        resource.data.instructorId == request.auth.uid ||
        (request.auth.uid in resource.data.studentIds && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['studentIds']))
      );
      allow delete: if request.auth != null && resource.data.instructorId == request.auth.uid;
    }
  }
}
```

**Storage Rules:**
```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /study_images/{userId}/{allPaths=**} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

### Step 5: Install Firebase SDK
```bash
npm install firebase @react-native-firebase/app @react-native-firebase/auth @react-native-firebase/firestore @react-native-firebase/storage
```

### Step 6: Get Firebase Config
1. Go to Project Settings
2. Scroll to "Your apps"
3. Copy the config object
4. Create `.env` file (see below)

---

## Option 2: Supabase (Alternative)

### Step 1: Create Supabase Project
1. Go to https://supabase.com/
2. Sign up / Login
3. Create new project
4. Wait for database to initialize

### Step 2: Get API Keys
1. Go to Project Settings > API
2. Copy:
   - Project URL
   - anon/public key
   - service_role key (keep secret!)

### Step 3: Install Supabase SDK
```bash
npm install @supabase/supabase-js
```

---

## Environment Variables Setup

Create `.env` file in project root:

```env
# Firebase Config
EXPO_PUBLIC_FIREBASE_API_KEY=your_api_key
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
EXPO_PUBLIC_FIREBASE_APP_ID=your_app_id

# Or Supabase
EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_anon_key

# Environment
EXPO_PUBLIC_ENV=production
```

**Important:** Add `.env` to `.gitignore` to keep secrets safe!

