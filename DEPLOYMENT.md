# Secure Folder Web App - Deployment Guide

## Vercel Deployment

### Prerequisites
- Vercel account (free at https://vercel.com)
- GitHub account (to connect your repository)

### Step 1: Push to GitHub
```bash
cd /home/ubuntu/secure-folder-web
git init
git add .
git commit -m "Initial commit: Secure Folder Web App"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/secure-folder-web.git
git push -u origin main
```

### Step 2: Deploy to Vercel
1. Go to https://vercel.com/dashboard
2. Click "Add New..." → "Project"
3. Select your GitHub repository "secure-folder-web"
4. Configure project settings:
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Install Command:** `npm install`

### Step 3: Add Environment Variables
In Vercel dashboard, go to Settings → Environment Variables and add:
- **Name:** `VITE_API_URL`
- **Value:** `https://your-backend-api-url.com` (replace with your backend URL)

### Step 4: Deploy
Click "Deploy" and wait for the build to complete.

## Environment Variables

The web app requires the following environment variable:

| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_API_URL` | Backend API URL | `https://api.example.com` |

## Backend API Configuration

Make sure your backend API is accessible from the web app and has CORS enabled for the Vercel domain.

Update your backend CORS settings to include:
```
https://your-vercel-domain.vercel.app
```

## Local Development

```bash
npm install
npm run dev
```

The app will be available at `http://localhost:5173`

## Building for Production

```bash
npm run build
npm run preview
```

## Troubleshooting

### CORS Errors
If you see CORS errors in the browser console:
1. Check that `VITE_API_URL` is set correctly
2. Verify your backend API has CORS enabled for your Vercel domain
3. Ensure the backend is running and accessible

### Build Failures
- Check that all dependencies are installed: `npm install`
- Verify Node.js version compatibility: `node --version`
- Clear build cache: `rm -rf dist node_modules && npm install`

## Support

For issues with Vercel deployment, visit: https://vercel.com/docs
