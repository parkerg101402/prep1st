# Firebase Setup - Step-by-Step Guide

Follow these steps in order to complete your Firebase setup.

## Prerequisites
- ✅ Firebase project created (you already did this)
- ✅ `.env` file created with your Firebase config (already done)

---

## Step 1: Enable Authentication (Email/Password)

### 1.1 Go to Authentication
1. Open https://console.firebase.google.com/
2. Select your project: **"prep-1st"**
3. In the left sidebar, click **"Authentication"**

### 1.2 Enable Email/Password Sign-in
1. Click the **"Get started"** button (if you see it)
2. Click the **"Sign-in method"** tab at the top
3. You'll see a list of sign-in providers
4. Click on **"Email/Password"** (first one in the list)
5. **Toggle ON** the first switch: "Enable Email/Password"
6. **Leave the second switch OFF** (Email link - passwordless sign-in) for now
7. Click **"Save"** at the bottom

✅ **Done!** Authentication is now enabled.

---

## Step 2: Create Firestore Database

### 2.1 Go to Firestore Database
1. In the left sidebar, click **"Firestore Database"**
2. Click **"Create database"** button

### 2.2 Choose Security Rules Mode
1. You'll see two options:
   - **Start in production mode** ← **SELECT THIS ONE**
   - Start in test mode
2. Click **"Next"**

### 2.3 Choose Database Location
1. Select the location closest to your users
   - For US: Choose **"us-central"** or **"us-east1"**
   - For other regions: Choose the closest option
2. Click **"Enable"**
3. Wait 30-60 seconds for the database to be created

✅ **Done!** Firestore Database is now created.

---

## Step 3: Add Firestore Security Rules

### 3.1 Go to Firestore Rules
1. In Firestore Database, click the **"Rules"** tab at the top
2. You'll see a code editor with default rules

### 3.2 Replace the Rules
1. **Delete all the existing code** in the editor
2. **Copy and paste** this code:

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
             exists(/databases/$(database)/documents/users/$(request.auth.uid)) &&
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

3. Click **"Publish"** button at the top
4. Wait for confirmation that rules are published

✅ **Done!** Security rules are now active.

---

## Step 4: Enable Storage

### 4.1 Go to Storage
1. In the left sidebar, click **"Storage"**
2. Click **"Get started"** button

### 4.2 Choose Security Rules Mode
1. Select **"Start in production mode"**
2. Click **"Next"**

### 4.3 Choose Storage Location
1. Select the **same location** as your Firestore database
   - If you chose "us-central" for Firestore, choose "us-central" here too
2. Click **"Done"**
3. Wait 30-60 seconds for Storage to be set up

✅ **Done!** Storage is now enabled.

---

## Step 5: Add Storage Security Rules

### 5.1 Go to Storage Rules
1. In Storage, click the **"Rules"** tab at the top
2. You'll see a code editor with default rules

### 5.2 Replace the Rules
1. **Delete all the existing code** in the editor
2. **Copy and paste** this code:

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

3. Click **"Publish"** button at the top
4. Wait for confirmation that rules are published

✅ **Done!** Storage security rules are now active.

---

## ✅ Setup Complete!

Your Firebase is now fully configured! Here's what you've set up:

- ✅ **Authentication** - Users can sign up and log in
- ✅ **Firestore Database** - Stores users, study logs, and classes
- ✅ **Storage** - Stores uploaded images
- ✅ **Security Rules** - Protects your data

---

## Quick Verification Checklist

After completing all steps, verify:

- [ ] Authentication → Sign-in method → Email/Password is **Enabled**
- [ ] Firestore Database → You see an empty database (no collections yet)
- [ ] Firestore Database → Rules tab → Shows your custom rules
- [ ] Storage → You see an empty storage bucket
- [ ] Storage → Rules tab → Shows your custom rules

---

## Next Step: Test Your App!

Now you can test your app:

```bash
npm start
```

Try:
1. **Sign up** - Create a new account
2. **Log in** - Login with your account
3. **Upload images** - Log study hours with images
4. **Check Firebase Console** - See your data appear in Firestore and Storage

---

## Troubleshooting

### "Permission denied" errors
- Make sure you published the security rules (clicked "Publish")
- Check that rules are saved (refresh the page and check)

### "Storage not found" errors
- Make sure Storage is enabled (Step 4)
- Check that you selected a location

### "Authentication failed"
- Make sure Email/Password is enabled (Step 1)
- Check your `.env` file has correct Firebase config

### Can't see data in Firestore
- Data will appear after you use the app
- Make sure you're logged in when testing

---

## Need Help?

If you get stuck:
1. Check the error message in your app console
2. Check Firebase Console for any error messages
3. Verify all 5 steps are completed
4. Make sure security rules are published (not just saved)

You're all set! 🎉

