# Multi-stage Dockerfile
# Stage 1: Build the React frontend
FROM node:20-alpine AS frontend-builder
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm install
COPY frontend/ ./
RUN npm run build

# Stage 2: Serve using Python FastAPI backend
FROM python:3.11-slim
WORKDIR /app

# Install system dependencies (curl for healthchecks)
RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Copy backend requirements and install dependencies
COPY backend/requirements.txt ./backend/
RUN pip install --no-cache-dir -r backend/requirements.txt

# Copy backend application source
COPY backend/ ./backend/

# Copy built frontend static files from Stage 1
COPY --from=frontend-builder /app/frontend/dist ./backend/frontend/dist

# Expose ports
ENV PORT=8080
EXPOSE 8080
EXPOSE 9000

# Copy and setup startup entrypoint
COPY start.sh ./
RUN chmod +x start.sh

CMD ["./start.sh"]
