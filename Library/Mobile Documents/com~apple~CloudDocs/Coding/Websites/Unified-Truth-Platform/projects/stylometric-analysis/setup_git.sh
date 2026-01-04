#!/bin/bash

# Setup Git repository and push to GitHub
echo "Setting up Git repository..."

# Initialize git if not already done
if [ ! -d ".git" ]; then
    git init -b main
    echo "Git repository initialized"
else
    echo "Git repository already exists"
fi

# Add all files
git add -A

# Commit changes
git commit -m "Initial project commit with organized structure"

# Add remote origin
git remote remove origin 2>/dev/null || true
git remote add origin https://github.com/blakeyoung81/Stylometric-Analysis-of-The-Book-of-Mormon.git

# Push to GitHub
echo "Pushing to GitHub..."
git push -u origin main

echo "Done! Your project is now on GitHub."
