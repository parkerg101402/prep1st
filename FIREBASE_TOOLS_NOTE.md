# Firebase Tools - Optional Installation

## You DON'T Need This Right Now!

The `firebase-tools` CLI is **optional** for your Expo mobile app. You can manage everything through the Firebase Console web interface.

## If You Want to Install It Later (Optional)

The permission error occurs because npm tries to install globally to `/usr/local/lib/node_modules/` which requires admin permissions.

### Option 1: Use sudo (not recommended for security)
```bash
sudo npm install -g firebase-tools
```

### Option 2: Use npx (no installation needed)
```bash
npx firebase-tools --version
```

### Option 3: Fix npm permissions (recommended)
```bash
# Create a directory for global packages
mkdir ~/.npm-global

# Configure npm to use the new directory
npm config set prefix '~/.npm-global'

# Add to your ~/.zshrc or ~/.bash_profile
export PATH=~/.npm-global/bin:$PATH

# Reload your shell
source ~/.zshrc  # or source ~/.bash_profile
```

## What You Actually Need

✅ **Already Installed:**
- `firebase` npm package (the SDK for your app)

✅ **Already Configured:**
- `.env` file with Firebase config
- Firebase service files created
- Backend abstraction layer ready

## Next Steps

1. Complete Firebase Console setup (Authentication, Firestore, Storage)
2. Add security rules in Firebase Console
3. Update app code to use new backend service
4. Test the app!

You can do all of this through the web interface - no CLI needed!

