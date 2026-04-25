# Deployment Guide: GitHub + Render

## Step 1: Push Code to GitHub
```bash
cd /c/Users/Admin/OneDrive/Desktop/"Node js"/cofee-shop

# Initialize git if not already done
git init
git add .
git commit -m "Initial commit: Coffee shop full stack"
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
git branch -M main
git push -u origin main
```

## Step 2: Deploy on Render
1. Go to https://render.com and sign up (free)
2. Connect your GitHub account
3. Click **New** → **Web Service**
4. Select your GitHub repository
5. Fill in these settings:
   - **Name**: coffee-shop-api
   - **Runtime**: Node
   - **Build Command**: `cd backend && npm install`
   - **Start Command**: `cd backend && npm start`
   - **Plan**: Free

6. Click **Deploy**

## Step 3: Test Your Deployment
Once Render deploys (2-3 min):
- Visit: `https://your-service-name.onrender.com`
- Login with: admin@coffee.com / admin123
- Test menu, cart, and payment flow

## Important Notes
- Free tier services go to sleep after 15 mins of inactivity (they wake up when accessed)
- Data stored in `db.json` resets on redeploy
- For persistent database, upgrade to paid Render plan or add PostgreSQL

## Custom Domain
After deployment works:
1. Go to Settings in Render
2. Add your custom domain
3. Update DNS records as instructed by Render
