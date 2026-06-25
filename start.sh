#!/bin/sh
# Navigate to the backend directory where code and configs are located
cd /app/backend

# Start the internal BigQuery MCP server in the background
echo "Starting internal BigQuery MCP server on port 9000..."
python mcp_server.py &

# Wait for MCP server to initialize
sleep 2

# Start the main JInsight FastAPI application (which serves both API and React frontend)
echo "Starting JInsight FastAPI application on port $PORT..."
uvicorn app:app --host 0.0.0.0 --port $PORT
