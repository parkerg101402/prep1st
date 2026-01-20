# Debug: Permission Error When Loading User

## Step 1: Use This Simpler Rule First

Go to Firebase Console → Firestore Database → Rules

**Delete everything and paste this simpler rule:**

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users collection - simple rules that definitely work
    match /users/{userId} {
      // Allow read/write if authenticated and it's their own document
      allow read, write: if request.auth != null && request.auth.uid == userId;
      // Allow instructors to read all users (for later)
      allow read: if request.auth != null && 
                     exists(/databases/$(database)/documents/users/$(request.auth.uid)) &&
                     get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'instructor';
    }
    
    // Study logs collection
    match /studyLogs/{logId} {
      allow read: if request.auth != null && (
        resource.data.studentId == request.auth.uid ||
        (exists(/databases/$(database)/documents/users/$(request.auth.uid)) &&
         get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'instructor')
      );
      allow create: if request.auth != null && 
                       request.auth.uid == request.resource.data.studentId;
      allow update, delete: if request.auth != null && (
        resource.data.studentId == request.auth.uid ||
        (exists(/databases/$(database)/documents/users/$(request.auth.uid)) &&
         get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'instructor')
      );
    }
    
    // Classes collection
    match /classes/{classId} {
      allow read: if request.auth != null && (
        resource.data.instructorId == request.auth.uid ||
        request.auth.uid in resource.data.studentIds
      );
      allow create: if request.auth != null && 
                       request.auth.uid == request.resource.data.instructorId;
      allow update: if request.auth != null && (
        resource.data.instructorId == request.auth.uid ||
        (request.auth.uid in resource.data.studentIds && 
         request.resource.data.diff(resource.data).affectedKeys().hasOnly(['studentIds']))
      );
      allow delete: if request.auth != null && 
                       resource.data.instructorId == request.auth.uid;
    }
  }
}
```

**Click "Publish"** and wait for confirmation.

## Step 2: Check Your User Document Exists

1. Go to Firebase Console → Firestore Database → Data
2. Click on the `users` collection
3. **Find your user document** (it should have your Firebase Auth UID as the document ID)
4. **Verify it exists** - If it doesn't exist, that's the problem!

## Step 3: Verify Your Firebase Auth User

1. Go to Firebase Console → Authentication → Users
2. **Find your user** (by email)
3. **Copy the UID** (it's in the first column)
4. **Go back to Firestore** and check if there's a document with that UID

## Step 4: If User Document Doesn't Exist

If you have a Firebase Auth user but no Firestore document:

1. **Option A: Let the app create it**
   - Try logging in with your credentials
   - The updated code should create the missing document

2. **Option B: Create it manually**
   - In Firestore, click "Add document"
   - Use your Firebase Auth UID as the document ID
   - Add these fields:
     ```json
     {
       "id": "your-uid-here",
       "name": "Your Name",
       "email": "your@email.com",
       "role": "student",
       "createdAt": [timestamp - use current time]
     }
     ```

## Step 5: Test Again

1. Restart your app: `npx expo start --clear`
2. Try logging in again
3. Check the console for detailed error messages

## Still Not Working?

If you still get permission errors after all this:

1. **Check the console logs** - I added detailed logging that will show:
   - The exact error code
   - Your user UID
   - What operation failed

2. **Temporarily use very open rules** (ONLY FOR TESTING):
   ```javascript
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /users/{userId} {
         allow read, write: if request.auth != null && request.auth.uid == userId;
       }
       match /{document=**} {
         allow read, write: if request.auth != null;
       }
     }
   }
   ```
   
   If this works, the issue is with the rules. If it doesn't, the issue is something else (like user document doesn't exist).

3. **Check your `.env` file** - Make sure:
   ```env
   EXPO_PUBLIC_BACKEND_SERVICE=firebase
   ```
   And all Firebase config values are correct.

## Common Issues

1. **Rules not published** - Make sure you clicked "Publish" and see confirmation
2. **User document doesn't exist** - Most common issue!
3. **Wrong project** - Make sure you're in "prep-1st" project
4. **Auth state not ready** - Try waiting a bit longer after login

Try these steps and let me know what you find!

