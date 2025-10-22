# Deployment Guide for Planning Poker

## Overview
This guide will help you deploy your Planning Poker application to the internet.
- **Frontend**: GitHub Pages
- **Backend**: Render.com (Free tier)

---

## Part 1: Deploy Backend to Render.com

### Step 1: Prepare Backend for Deployment

The backend is already configured. Make sure you have the following files in the `server` folder:
- `index.js` - Main server file
- `package.json` - Dependencies

### Step 2: Deploy to Render.com

1. Go to [https://render.com](https://render.com) and sign up (use your GitHub account)

2. Click **"New +"** → **"Web Service"**

3. Connect your GitHub repository: `suryap-sme/planning-poker`

4. Configure the service:
   - **Name**: `planning-poker-backend`
   - **Root Directory**: `server`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Instance Type**: `Free`

5. Add Environment Variables (if needed):
   - No special env vars needed for basic setup

6. Click **"Create Web Service"**

7. Wait for deployment (5-10 minutes). You'll get a URL like:
   `https://planning-poker-backend.onrender.com`

8. **Copy this URL** - you'll need it for the frontend!

---

## Part 2: Deploy Frontend to GitHub Pages

### Step 1: Update Backend URL

1. Update `.env.production` file with your Render backend URL:
   ```
   VITE_SERVER_URL=https://planning-poker-backend.onrender.com
   ```

2. Update the CORS settings in `server/index.js`:
   ```javascript
   const io = new Server(server, {
     cors: {
       origin: ["http://localhost:5173", "https://suryap-sme.github.io"],
       methods: ["GET", "POST"]
     }
   });
   ```

### Step 2: Commit and Push Changes

```bash
git add .
git commit -m "Prepare for deployment"
git push origin main
```

### Step 3: Deploy to GitHub Pages

```bash
npm run deploy
```

This will:
1. Build your React app
2. Create a `gh-pages` branch
3. Deploy to GitHub Pages

### Step 4: Enable GitHub Pages

1. Go to your GitHub repository: `https://github.com/suryap-sme/planning-poker`
2. Click **Settings** → **Pages**
3. Source should be set to `gh-pages` branch (automatically done by gh-pages)
4. Your site will be published at: `https://suryap-sme.github.io/planning-poker`

### Step 5: Update Render CORS Settings

After GitHub Pages is live, update the CORS settings in `server/index.js` on Render:

```javascript
cors: {
  origin: [
    "http://localhost:5173",
    "https://suryap-sme.github.io"
  ],
  methods: ["GET", "POST"]
}
```

Commit and push this change to trigger a new Render deployment.

---

## Alternative Backend Hosting Options

### Option 1: Railway.app
1. Sign up at [railway.app](https://railway.app)
2. New Project → Deploy from GitHub
3. Select the `server` folder
4. Add start command: `npm start`

### Option 2: Heroku
1. Sign up at [heroku.com](https://heroku.com)
2. Install Heroku CLI
3. Create new app
4. Deploy the server folder

### Option 3: Fly.io
1. Sign up at [fly.io](https://fly.io)
2. Install flyctl
3. Run `fly launch` in the server directory

---

## Testing Your Deployment

1. Open `https://suryap-sme.github.io/planning-poker`
2. Login as Scrum Master
3. Open another browser/incognito window
4. Login as Team Member
5. Test the voting functionality

---

## Troubleshooting

### Frontend can't connect to backend
- Check browser console for errors
- Verify VITE_SERVER_URL in .env.production
- Verify CORS settings on backend

### GitHub Pages shows 404
- Check that gh-pages branch exists
- Verify Settings → Pages is enabled
- Wait 5-10 minutes for deployment

### Backend not responding
- Check Render logs
- Verify the backend URL is correct
- Check if the free tier is still active

---

## Maintenance

### Free Tier Limitations
- **Render Free Tier**: 
  - Sleeps after 15 minutes of inactivity
  - Takes 30-60 seconds to wake up
  - 750 hours/month free

### Keeping Backend Awake (Optional)
Use a service like [UptimeRobot](https://uptimerobot.com) to ping your backend every 5 minutes to keep it awake.

---

## Cost
- Frontend (GitHub Pages): **FREE** ✅
- Backend (Render Free): **FREE** ✅
- Total Cost: **$0/month** 🎉
