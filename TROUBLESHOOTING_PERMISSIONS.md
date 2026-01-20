# Troubleshooting: Permission Denied Error

If you're still getting "Missing or insufficient permissions" after updating the rules, try these steps:

## Step 1: Verify Rules Are Actually Published

1. Go to Firebase Console → Firestore Database → Rules
2. **Check the timestamp** at the top - it should show when rules were last published
3. If you don't see a recent timestamp, the rules weren't published
4. **Click "Publish" again** and wait for confirmation

## Step 2: Check Rule Syntax

Make sure your rules look exactly like this (no extra characters):

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function isAuthenticated() {
      return request.auth != null;
    }
    
    function isInstructor() {
      return isAuthenticated() && 
             exists(/databases/$(database)/documents/users/$(request.auth.uid)) &&
             get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'instructor';
    }
    
    match /users/{userId} {
      allow read: if isAuthenticated() && (
        request.auth.uid == userId || 
        isInstructor()
      );
      allow create: if isAuthenticated() && request.auth.uid == userId;
      allow update: if isAuthenticated() && request.auth.uid == userId;
      allow delete: if isAuthenticated() && request.auth.uid == userId;
    }
    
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

## Step 3: Temporarily Use Test Mode (For Debugging)

To verify the issue is with rules and not something else:

1. Go to Firestore Database → Rules
2. Replace with this **TEMPORARY** test rule:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.time < timestamp.date(2026, 12, 31);
    }
  }
}
```

3. Click **Publish**
4. Try signing up - if it works, the issue is with your security rules
5. **Switch back to secure rules** after testing!

## Step 4: Check Authentication is Enabled

1. Go to **Authentication** → **Sign-in method**
2. Verify **Email/Password** shows **"Enabled"** (green checkmark)
3. If not, click on it and toggle it ON, then Save

## Step 5: Check Browser Console for Detailed Error

1. Open your app in Expo
2. Open browser console (if using web) or check Metro bundler logs
3. Look for more detailed error messages
4. The error might tell you which collection/operation is failing

## Step 6: Verify Firebase Config

Make sure your `.env` file has the correct values:

```env
EXPO_PUBLIC_FIREBASE_API_KEY=your_key
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=prep-1st.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=prep-1st
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=prep-1st.firebasestorage.app
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=803414442252
EXPO_PUBLIC_FIREBASE_APP_ID=1:803414442252:web:debab71c93c8eb6f68c929
EXPO_PUBLIC_BACKEND_SERVICE=firebase
```

## Step 7: Restart Your App

After updating rules:
1. Stop your Expo app (Ctrl+C)
2. Clear cache: `npm start -- --clear` or `npx expo start --clear`
3. Try again

## Common Mistakes

1. **Rules saved but not published** - Must click "Publish", not just "Save"
2. **Wrong project selected** - Make sure you're in "prep-1st" project
3. **Rules have syntax errors** - Check for typos, missing brackets, etc.
4. **Using old cached rules** - Clear browser cache or use incognito mode

## Still Not Working?

If none of the above works, try this minimal rule set to test:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

This allows users to read/write only their own user document. If this works, we know the issue is with the more complex rules.

