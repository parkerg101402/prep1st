# Firebase Testing Checklist

## ✅ What's Working
- ✅ Sign up - Successfully creating accounts
- ✅ User documents being created in Firestore

## Testing Steps

### 1. Test Login
- [ ] Log out (if logged in)
- [ ] Try logging in with the account you just created
- [ ] Should successfully log in and show your home screen

### 2. Test Student Features (if you're a student)
- [ ] View "Join Class" and "Show Classes" buttons
- [ ] Try joining a class with a code
- [ ] Create a class (if you're an instructor) or have an instructor create one
- [ ] Try logging study hours:
  - [ ] Upload images
  - [ ] Enter time spent
  - [ ] Add subject and notes (optional)
  - [ ] Submit
- [ ] View study history
- [ ] Check that images display correctly

### 3. Test Instructor Features (if you're an instructor)
- [ ] View "Create Class" and "View Classes" buttons
- [ ] Create a new class:
  - [ ] Enter class name
  - [ ] Enter 4-digit code
  - [ ] Submit
- [ ] View classes list
- [ ] View students in a class
- [ ] Click on a student to view their details
- [ ] View student study logs and images
- [ ] Try zooming on images

### 4. Test Data Persistence
- [ ] Log out
- [ ] Close the app completely
- [ ] Reopen the app
- [ ] Log in again
- [ ] Verify all your data is still there:
  - [ ] Classes you created/joined
  - [ ] Study logs you created
  - [ ] Images you uploaded

### 5. Test Image Storage
- [ ] Upload images when logging study hours
- [ ] Check Firebase Console → Storage → Should see images in `study_images/{userId}/`
- [ ] Verify images display when viewing study history
- [ ] Verify images display when instructor views student details

### 6. Test Multiple Accounts
- [ ] Create a second account (different email)
- [ ] Create a class as instructor account
- [ ] Join that class as student account
- [ ] Log study hours as student
- [ ] View student logs as instructor

## If Everything Works ✅

We can then:
1. **Tighten the security rules** (make them more secure)
2. **Test production build**
3. **Prepare for app store submission**

## If Something Doesn't Work ❌

Note what's broken:
- What feature?
- What error message?
- When does it happen?

Then we can fix it!

---

**Start testing and let me know what works and what doesn't!**

