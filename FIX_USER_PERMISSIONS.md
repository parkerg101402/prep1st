# Fix: User Permission Error & Duplicate Email Issue

## Issues Fixed

### 1. "Error loading user" Permission Error
- Added better error handling in `getCurrentUser`
- Added small delay to ensure auth state is fully established
- Better error messages

### 2. Email Already Exists But User Not in Database
- If Firebase Auth user exists but Firestore document doesn't, the app will now:
  - Sign in with existing credentials
  - Create the missing Firestore document
  - Complete registration

## What Changed

### In `createUserAccount`:
- Now handles case where Firebase Auth user exists but Firestore document doesn't
- Will create the missing Firestore document if Auth user exists
- Better error messages

### In `getCurrentUser`:
- Added try-catch to handle permission errors gracefully
- Returns null instead of throwing if permission denied

### In `AuthContext`:
- Added small delay to ensure auth state is fully established
- Better error handling

## Still Getting Permission Error?

Make sure your Firestore rules allow reading your own user document:

```javascript
match /users/{userId} {
  allow read: if isAuthenticated() && (
    request.auth.uid == userId || 
    isInstructor()
  );
  allow create: if isAuthenticated() && request.auth.uid == userId;
  allow update: if isAuthenticated() && request.auth.uid == userId;
  allow delete: if isAuthenticated() && request.auth.uid == userId;
}
```

**Important:** Make sure you clicked **"Publish"** in Firebase Console, not just "Save".

## If You Manually Deleted a User

If you manually deleted a user from Firestore but they still exist in Firebase Authentication:

### Option 1: Delete from Authentication Too
1. Go to Firebase Console → Authentication → Users
2. Find the user by email
3. Delete them from Authentication as well

### Option 2: Let the App Handle It
The app will now automatically create the missing Firestore document when the user tries to register again (they'll need to use the same password they originally used).

## Test

1. Restart your app: `npx expo start --clear`
2. Try logging in with your existing account
3. Should work now!

