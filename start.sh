#!/bin/bash

# Mini Wallet Application Startup Script

echo "🚀 Starting Mini Wallet Application..."

# Check if we're in the right directory
if [ ! -d "mini-wallet-backend" ] || [ ! -d "mini-wallet-frontend" ]; then
    echo "❌ Error: Please run this script from the project root directory"
    echo "   Expected directories: mini-wallet-backend, mini-wallet-frontend"
    exit 1
fi

# Function to check if a command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Check prerequisites
echo "🔍 Checking prerequisites..."

if ! command_exists php; then
    echo "❌ PHP is not installed. Please install PHP 8.4+"
    exit 1
fi

if ! command_exists composer; then
    echo "❌ Composer is not installed. Please install Composer"
    exit 1
fi

if ! command_exists node; then
    echo "❌ Node.js is not installed. Please install Node.js 18+"
    exit 1
fi

if ! command_exists npm; then
    echo "❌ npm is not installed. Please install npm"
    exit 1
fi

echo "✅ All prerequisites are installed"

# Start backend
echo "🔧 Starting Laravel backend..."
cd mini-wallet-backend

# Check if .env exists
if [ ! -f ".env" ]; then
    echo "📝 Creating .env file..."
    cp .env.example .env
    php artisan key:generate
fi

# Install dependencies if needed
if [ ! -d "vendor" ]; then
    echo "📦 Installing backend dependencies..."
    composer install
fi

# Run migrations and seeders
echo "🗄️ Setting up database..."
php artisan migrate --force
php artisan db:seed --force

# Start Laravel server in background
echo "🌐 Starting Laravel server on http://localhost:8000"
php artisan serve --host=0.0.0.0 --port=8000 &
BACKEND_PID=$!

# Go back to root directory
cd ..

# Start frontend
echo "🎨 Starting Vue.js frontend..."
cd mini-wallet-frontend

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    echo "📦 Installing frontend dependencies..."
    npm install
fi

# Start Vite dev server in background
echo "🌐 Starting Vite dev server on http://localhost:3000"
npm run dev &
FRONTEND_PID=$!

# Go back to root directory
cd ..

echo ""
echo "🎉 Mini Wallet Application is starting up!"
echo ""
echo "📱 Frontend: http://localhost:3000"
echo "🔧 Backend API: http://localhost:8000"
echo ""
echo "🧪 Test Users:"
echo "   Email: john@example.com, Password: password (Balance: $1,000)"
echo "   Email: jane@example.com, Password: password (Balance: $500)"
echo "   Email: bob@example.com, Password: password (Balance: $250)"
echo "   Email: alice@example.com, Password: password (Balance: $750)"
echo ""
echo "Press Ctrl+C to stop both servers"

# Function to cleanup on exit
cleanup() {
    echo ""
    echo "🛑 Stopping servers..."
    kill $BACKEND_PID 2>/dev/null
    kill $FRONTEND_PID 2>/dev/null
    echo "✅ Servers stopped"
    exit 0
}

# Set up signal handlers
trap cleanup SIGINT SIGTERM

# Wait for both processes
wait
