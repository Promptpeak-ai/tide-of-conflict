#!/bin/bash

# Tide of Conflict - Deployment Script
# This script helps deploy the application to various platforms

echo "🌊 Tide of Conflict - Deployment Script"
echo "======================================="

# Check if Node.js and npm are available
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

echo "✅ Node.js and npm are available"

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Run build
echo "🔨 Building the application..."
npm run build

if [ $? -eq 0 ]; then
    echo "✅ Build completed successfully!"
    echo ""
    echo "🚀 Deployment options:"
    echo "1. Vercel: Run 'vercel deploy' in this directory"
    echo "2. Docker: Run 'docker build -t tide-of-conflict .' to build image"
    echo "3. Local: Run 'npm start' to serve the built application"
    echo ""
    echo "📊 Your conflict visualization is ready!"
else
    echo "❌ Build failed. Please check the errors above."
    exit 1
fi