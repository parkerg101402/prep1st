# Adding the Prep1st Logo Image

## Steps to Add Your Logo:

1. **Place your logo file** in the following location:
   ```
   /assets/images/prep1st-logo-icon.png
   ```

2. **Logo Requirements:**
   - File name: `prep1st-logo-icon.png`
   - Format: PNG (with transparency preferred)
   - Recommended size: 140x140 pixels or larger (for @2x and @3x support)
   - The logo should be the gold square icon with the purple person silhouette and gold stars

3. **For High-DPI Support (Optional but Recommended):**
   You can also add:
   - `prep1st-logo-icon@2x.png` (280x280 pixels)
   - `prep1st-logo-icon@3x.png` (420x420 pixels)

4. **After adding the file:**
   - The app will automatically pick it up
   - If you need to clear cache, run: `npx expo start --clear`

## Current Logo Path:
The code is looking for the logo at:
```
@/assets/images/prep1st-logo-icon.png
```

Which translates to:
```
/assets/images/prep1st-logo-icon.png
```

## If You Have a Different File Name:
If your logo file has a different name, update line 67 in `app/src/screens/RoleSelectScreen.tsx`:
```tsx
source={require('@/assets/images/YOUR-FILE-NAME.png')}
```



