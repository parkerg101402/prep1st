# Firebase Setup Walkthrough - Step by Step

## Step 1: Create Firebase Project

### 1.1 Go to Firebase Console
1. Open your browser and go to: **https://console.firebase.google.com/**
2. Sign in with your Google account (or create one if needed)

### 1.2 Create New Project
1. Click the **"Add project"** button (or "Create a project" if it's your first)
2. **Project name:** Enter "Prep1st SAT Study" (or your preferred name)
3. Click **"Continue"**

### 1.3 Configure Google Analytics (Optional)
1. You'll be asked if you want to enable Google Analytics
2. **Recommended:** Enable it (it's free and useful for app insights)
3. Select or create a Google Analytics account
4. Click **"Create project"**
5. Wait 30-60 seconds for Firebase to set up your project
6. Click **"Continue"** when ready

### 1.4 Project Created! ✅
You should now see your Firebase project dashboard.

---

## Step 2: Install Firebase SDK

### 2.1 Install Firebase Package
Open your terminal in the project directory and run:

```bash
cd /Users/grantparker/sat-study-checkin
npm install firebase
```

This will install the Firebase JavaScript SDK.

### 2.2 Verify Installation
You should see `firebase` added to your `package.json` dependencies.

---

## Step 3: Configure Firebase in App

### 3.1 Get Your Firebase Config

1. In Firebase Console, click the **gear icon** (⚙️) next to "Project Overview"
2. Select **"Project settings"**
3. Scroll down to **"Your apps"** section
4. You'll see options for iOS, Android, and Web
5. **For now, click the Web icon (</>)** to add a web app
6. **App nickname:** Enter "Prep1st Web App" (or any name)
7. **Check the box** for "Also set up Firebase Hosting" (optional, but recommended)
8. Click **"Register app"**

### 3.2 Copy Your Config Values

You'll see a code snippet like this:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
  authDomain: "prep1st-sat-study.firebaseapp.com",
  projectId: "prep1st-sat-study",
  storageBucket: "prep1st-sat-study.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abcdefghijklmnop"
};
```

**Copy these values!** You'll need them in the next step.

### 3.3 Create Environment File

1. In your project root, create a file named `.env`
2. Add your Firebase config values:

```env
EXPO_PUBLIC_ENV=development
EXPO_PUBLIC_FIREBASE_API_KEY=AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=prep1st-sat-study.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=prep1st-sat-study
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=prep1st-sat-study.appspot.com
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789012
EXPO_PUBLIC_FIREBASE_APP_ID=1:123456789012:web:abcdefghijklmnop
EXPO_PUBLIC_BACKEND_SERVICE=firebase
```

**Replace the values with your actual Firebase config!**

### 3.4 Create Firebase Service File

I'll create the Firebase initialization file for you. This will set up Firebase in your app.

---

## Step 4: Set Up Authentication

### 4.1 Enable Email/Password Authentication

1. In Firebase Console, go to **"Authentication"** in the left sidebar
2. Click **"Get started"** (if you haven't enabled it yet)
3. Click the **"Sign-in method"** tab
4. Click on **"Email/Password"**
5. **Toggle ON** "Email/Password" (first switch)
6. **Toggle ON** "Email link (passwordless sign-in)" if you want (optional)
7. Click **"Save"**

### 4.2 Authentication is Ready! ✅

Your users can now sign up and log in with email/password.

---

## Step 5: Migrate Data Models to Firestore

### 5.1 Create Firestore Database

1. In Firebase Console, go to **"Firestore Database"** in the left sidebar
2. Click **"Create database"**
3. **Security rules:** Select **"Start in production mode"** (we'll add security rules later)
4. Click **"Next"**
5. **Location:** Choose the closest location to your users (e.g., `us-central` for US)
6. Click **"Enable"**
7. Wait for the database to be created (30-60 seconds)

### 5.2 Set Up Security Rules

1. In Firestore Database, click the **"Rules"** tab
2. Replace the default rules with these secure rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Helper function to check if user is authenticated
    function isAuthenticated() {
      return request.auth != null;
    }
    
    // Helper function to check if user is instructor
    function isInstructor() {
      return isAuthenticated() && 
             get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'instructor';
    }
    
    // Users collection
    match /users/{userId} {
      allow read: if isAuthenticated() && (
        request.auth.uid == userId || 
        isInstructor()
      );
      allow create: if isAuthenticated() && request.auth.uid == userId;
      allow update: if isAuthenticated() && request.auth.uid == userId;
      allow delete: if isAuthenticated() && request.auth.uid == userId;
    }
    
    // Study logs collection
    match /studyLogs/{logId} {
      allow read: if isAuthenticated() && (
        resource.data.studentId == request.auth.uid ||
        isInstructor()
      );
      allow create: if isAuthenticated() && 
                       request.auth.uid == request.resource.data.studentId;
      allow update: if isAuthenticated() && (
        resource.data.studentId == request.auth.uid ||
        isInstructor()
      );
      allow delete: if isAuthenticated() && (
        resource.data.studentId == request.auth.uid ||
        isInstructor()
      );
    }
    
    // Classes collection
    match /classes/{classId} {
      allow read: if isAuthenticated() && (
        resource.data.instructorId == request.auth.uid ||
        request.auth.uid in resource.data.studentIds
      );
      allow create: if isAuthenticated() && 
                       request.auth.uid == request.resource.data.instructorId;
      allow update: if isAuthenticated() && (
        resource.data.instructorId == request.auth.uid ||
        (request.auth.uid in resource.data.studentIds && 
         request.resource.data.diff(resource.data).affectedKeys().hasOnly(['studentIds']))
      );
      allow delete: if isAuthenticated() && 
                       resource.data.instructorId == request.auth.uid;
    }
  }
}
```

3. Click **"Publish"** to save the rules

### 5.3 Data Structure

Your Firestore will have these collections:
- `users` - User accounts (students and instructors)
- `studyLogs` - Study time logs
- `classes` - Class information

I'll create the service layer to handle all data operations.

---

## Step 6: Set Up Image Storage

### 6.1 Enable Firebase Storage

1. In Firebase Console, go to **"Storage"** in the left sidebar
2. Click **"Get started"**
3. **Security rules:** Select **"Start in production mode"** (we'll add security rules)
4. Click **"Next"**
5. **Location:** Choose the same location as your Firestore database
6. Click **"Done"**
7. Wait for Storage to be set up (30-60 seconds)

### 6.2 Set Up Storage Security Rules

1. In Storage, click the **"Rules"** tab
2. Replace the default rules with these secure rules:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    // Study images - users can only upload to their own folder
    match /study_images/{userId}/{allPaths=**} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

3. Click **"Publish"** to save the rules

### 6.3 Storage Structure

Images will be stored in: `study_images/{userId}/{filename}`

This ensures:
- Each user's images are organized
- Users can only upload to their own folder
- All authenticated users can view images (for instructors viewing student work)

---

## Next Steps After Setup

Once you've completed all 6 steps:

1. ✅ **Tell me when you're done** - I'll create the Firebase service files
2. ✅ **I'll implement:**
   - Firebase initialization (`app/src/services/firebase.ts`)
   - Backend service layer (`app/src/services/backend.ts`)
   - Migration from AsyncStorage to Firebase
   - Secure authentication with password hashing
   - Image upload to Firebase Storage

3. ✅ **Test everything** together

---

## Quick Checklist

- [ ] Firebase project created
- [ ] Firebase SDK installed (`npm install firebase`)
- [ ] Firebase config copied to `.env` file
- [ ] Authentication enabled (Email/Password)
- [ ] Firestore database created
- [ ] Firestore security rules added
- [ ] Storage enabled
- [ ] Storage security rules added

**Once all checked, let me know and I'll implement the code!** 🚀

