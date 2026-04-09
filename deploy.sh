#!/bin/bash

# Navigate to the script's directory
cd "$(dirname "$0")"

echo "=== 🚀 Starting Port Manager Deployment ==="

# 1. Check and install dependencies
echo ">> [1/3] Checking Node dependencies..."
npm install

# 2. Start or restart PM2 process
echo ">> [2/3] Managing PM2 process..."
if pm2 describe port-manager > /dev/null 2>&1; then
    echo "Service 'port-manager' already exists. Restarting..."
    pm2 restart port-manager
else
    echo "Starting new service 'port-manager'..."
    pm2 start server.js --name "port-manager"
fi

# 3. Save PM2 list so it restores after a reboot (optional)
echo ">> [3/3] Saving PM2 state..."
pm2 save

echo "=== ✅ Deployment Successful ==="
echo "The Port Manager is now running."
echo "You can view logs using: pm2 logs port-manager"
