# Deployment Guide — GitHub, GitHub Actions & GitHub Pages

## 1. Push to GitHub
```bash
git init
git add .
git commit -m "feat: full vivo EasyShare-inspired LocalShare suite"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

## 2. Enable GitHub Pages (Windows, iOS, Linux & Any Browser)
1. Go to your repository on GitHub → **Settings** → **Pages**.
2. Under **Build and deployment → Source**, choose **GitHub Actions**.
3. Push to `main` (or trigger **Deploy LocalShare to GitHub Pages** manually in **Actions**).
4. Open `https://<your-username>.github.io/<your-repo>/` on Windows, iOS, Linux, Android, or macOS devices on the same Wi-Fi or hotspot.

## 3. Download Android & macOS Builds from GitHub Actions
* **Android APK**: Open **Actions → Build Android APK** → download **LocalShare-Android-APK**.
* **macOS App**: Open **Actions → Build macOS App** → download **LocalShare-macOS-App** (`LocalShare-macOS.zip`).
