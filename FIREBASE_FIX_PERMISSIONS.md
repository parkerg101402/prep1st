# Fix: Missing or Insufficient Permissions Error

This error occurs when signing up because Firestore security rules aren't allowing user creation.

## Quick Fix: Update Firestore Security Rules

### Step 1: Go to Firestore Rules
1. Open https://console.firebase.google.com/
2. Select your project: **"prep-1st"**
3. Click **"Firestore Database"** in the left sidebar
4. Click the **"Rules"** tab

### Step 2: Replace the Rules
1. **Delete all existing code** in the editor
2. **Copy and paste** this updated code:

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
      // Allow read if user is reading their own data or is an instructor
      allow read: if isAuthenticated() && (
        request.auth.uid == userId || 
        isInstructor()
      );
      // Allow create if user is creating their own document (during signup)
      allow create: if isAuthenticated() && request.auth.uid == userId;
      // Allow update if user is updating their own document
      allow update: if isAuthenticated() && request.auth.uid == userId;
      // Allow delete if user is deleting their own document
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
4. Wait for confirmation: "Rules published successfully"

### Step 3: Verify Rules Are Published
1. **Refresh the page** (F5 or Cmd+R)
2. Go back to the Rules tab
3. Make sure you see your rules (not the default rules)
4. Check the top - it should say when rules were last published

## Alternative: Temporarily Use Test Mode (For Testing Only)

If you're still having issues, you can temporarily use test mode to verify everything works:

⚠️ **WARNING: Only use this for testing! It's not secure for production.**

1. Go to Firestore Database → Rules
2. Replace with this (ONLY FOR TESTING):

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.time < timestamp.date(2025, 12, 31);
    }
  }
}
```

3. Publish
4. Test signup - it should work
5. **Then switch back to the secure rules above** before going to production!

## Check Authentication is Enabled

Make sure Authentication is properly set up:

1. Go to **Authentication** → **Sign-in method**
2. Verify **"Email/Password"** is **Enabled** (toggle should be ON)
3. If not enabled, enable it and click Save

## Common Issues

### Rules Not Published
- Make sure you clicked **"Publish"** (not just "Save")
- Refresh the page and check the Rules tab again
- Rules must say "Published" not just "Saved"

### Authentication Not Enabled
- Go to Authentication → Sign-in method
- Make sure Email/Password is enabled

### Timing Issue
- Sometimes there's a delay after publishing rules
- Wait 30 seconds and try again
- Or refresh the Firebase Console page

## Test After Fixing

1. Try signing up again in your app
2. Should work now!
3. Check Firestore Database → Data tab → Should see a `users` collection with your new user

---

**After fixing, please switch back to the secure rules (first set) for production use!**

