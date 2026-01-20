# GitHub Pages Setup Instructions

## Files Created
- ✅ `docs/privacy-policy.html` - Your privacy policy page
- ✅ `docs/index.html` - Redirect to privacy policy

## Step-by-Step Setup

### 1. Push Your Repository to GitHub

If you haven't already, create a GitHub repository and push your code:

```bash
# If you haven't initialized a remote yet:
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
git branch -M main
git push -u origin main
```

**Important:** Replace `YOUR_USERNAME` and `YOUR_REPO_NAME` with your actual GitHub username and repository name.

### 2. Enable GitHub Pages

1. Go to your GitHub repository on GitHub.com
2. Click on **Settings** (top right of the repository)
3. Scroll down to **Pages** in the left sidebar
4. Under **Source**, select **Deploy from a branch**
5. Select **main** branch and **/docs** folder
6. Click **Save**

### 3. Access Your Privacy Policy

Your privacy policy will be available at:
```
https://YOUR_USERNAME.github.io/YOUR_REPO_NAME/privacy-policy.html
```

**Example:** If your username is `prep1st` and your repo is `sat-study-checkin`, your URL would be:
```
https://prep1st.github.io/sat-study-checkin/privacy-policy.html
```

### 4. Update app.json

Once you have your GitHub Pages URL, update `app.json`:

1. Open `app.json`
2. Find the `privacyPolicy` field
3. Update it with your actual GitHub Pages URL:
   ```json
   "privacyPolicy": "https://YOUR_USERNAME.github.io/YOUR_REPO_NAME/privacy-policy.html"
   ```

### 5. Commit and Push Changes

After updating `app.json`:

```bash
git add docs/ app.json
git commit -m "Add privacy policy for GitHub Pages"
git push
```

## Custom Domain (Optional)

If you have a custom domain, you can:
1. Add a `CNAME` file in the `docs/` folder with your domain
2. Configure DNS settings in your domain provider
3. Update the domain in GitHub Pages settings

## Updating the Privacy Policy

To update your privacy policy:
1. Edit `docs/privacy-policy.html`
2. Commit and push changes
3. GitHub Pages will automatically update (may take a few minutes)

## Testing Locally

You can test the privacy policy HTML file locally by:
1. Opening `docs/privacy-policy.html` in your web browser
2. Or using a local server: `python3 -m http.server 8000` (then visit `http://localhost:8000/docs/privacy-policy.html`)

## Need to Update Contact Information?

Edit `docs/privacy-policy.html` and update:
- The contact email/website in the "Contact Us" section
- Any other information specific to your organization

