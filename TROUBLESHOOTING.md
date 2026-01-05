# Frontend Troubleshooting Guide

## Issue: Blank Page at http://localhost:5173

### Steps to Fix:

#### 1. Kill All Node/Vite Processes

```bash
# Find all node processes
tasklist | findstr node

# Kill them (replace PID with actual process ID)
taskkill /F /PID <PID>
```

#### 2. Clear Vite Cache

```bash
cd c:/wamp64/www/bloghub-fresh/frontend
rm -rf node_modules/.vite
rm -rf dist
```

#### 3. Restart the Frontend Server

```bash
cd c:/wamp64/www/bloghub-fresh/frontend
npm run dev
```

#### 4. Open Browser and Check Console

1. Open http://localhost:5173 (use the exact port shown in terminal)
2. Press F12 to open Developer Tools
3. Check the Console tab for any errors
4. Check the Network tab to see if files are loading

### Common Issues:

#### Issue 1: Port Already in Use
- **Symptom**: Server starts on port 5174 instead of 5173
- **Solution**: Kill the process using port 5173 (see step 1 above)

#### Issue 2: Module Not Found Errors
- **Symptom**: Console shows "Cannot find module" errors
- **Solution**: Reinstall dependencies
```bash
cd c:/wamp64/www/bloghub-fresh/frontend
rm -rf node_modules
npm install --legacy-peer-deps
```

#### Issue 3: API Connection Failed
- **Symptom**: Console shows CORS or network errors
- **Solution**: Make sure backend is running
```bash
# In a separate terminal
cd c:/wamp64/www/bloghub-fresh
php artisan serve
```

#### Issue 4: White Screen / Blank Page
- **Symptom**: Page loads but shows nothing
- **Possible causes**:
  1. JavaScript error preventing React from mounting
  2. Missing files or broken imports
  3. CSS issues hiding content

**Solution**:
1. Open browser console (F12)
2. Look for red error messages
3. Common errors:
   - "Failed to fetch" → Backend not running
   - "Module not found" → Missing dependency
   - "Unexpected token" → Syntax error in code

### Quick Verification Checklist:

- [ ] Backend is running at http://localhost:8000
- [ ] Frontend server is running (check terminal)
- [ ] Browser is accessing the correct port
- [ ] No errors in browser console
- [ ] No errors in terminal where frontend is running

### API Test:

Test if backend is working:
```bash
curl http://localhost:8000/api/v1/posts
```

Should return JSON with blog posts.

### Manual Check - Files Required:

Verify these files exist:
```bash
ls c:/wamp64/www/bloghub-fresh/frontend/src/main.jsx
ls c:/wamp64/www/bloghub-fresh/frontend/src/App.jsx
ls c:/wamp64/www/bloghub-fresh/frontend/src/index.css
ls c:/wamp64/www/bloghub-fresh/frontend/index.html
```

### If Still Blank:

1. **Hard refresh browser**: Ctrl+Shift+R (or Cmd+Shift+R on Mac)
2. **Clear browser cache**: In DevTools → Application → Clear storage
3. **Try incognito mode**: To rule out browser extension issues
4. **Check browser console**: Any error messages?
5. **Check network tab**: Are the JavaScript files loading?

### Expected Behavior:

When working correctly, you should see:
- A header with "BlogHub" logo and navigation
- A grid of 4 blog posts with images
- Category badges and reading time
- A responsive, colorful design

### Need More Help?

Check these locations for errors:
- **Browser Console**: F12 → Console tab
- **Network Tab**: F12 → Network tab
- **Terminal Output**: Where `npm run dev` is running
- **Backend Logs**: c:/wamp64/www/bloghub-fresh/storage/logs/laravel.log
