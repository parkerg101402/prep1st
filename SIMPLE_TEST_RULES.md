# Simple Test Rules - Use This First!

## Step 1: Use This Minimal Rule to Test

Go to Firebase Console → Firestore Database → Rules tab

**Delete everything and paste this:**

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    match /studyLogs/{logId} {
      allow read, write: if request.auth != null;
    }
    match /classes/{classId} {
      allow read, write: if request.auth != null;
    }
  }
}
```

**Click "Publish"** and wait for confirmation.

**Then try signing up again.**

---

## If That Works:

Switch to the secure rules (below). If it doesn't work, the issue is something else (not the rules).

---

## Secure Rules (Use After Testing):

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

