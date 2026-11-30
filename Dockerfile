# ==============================================================================
# Stage 1: Build React Vite Frontend
# ==============================================================================
FROM node:20-alpine AS frontend-builder
WORKDIR /app/frontend

COPY frontend/package*.json ./
RUN npm ci

COPY frontend/ ./
RUN npm run build

# ==============================================================================
# Stage 2: Python FastAPI Backend & Unified Production Server
# ==============================================================================
FROM python:3.11-slim
WORKDIR /app

# System tools
RUN apt-get update && apt-get install -y --no-install-recommends curl && rm -rf /var/lib/apt/lists/*

# Python requirements
COPY backend/requirements.txt ./backend/
RUN pip install --no-cache-dir -r backend/requirements.txt

# Copy backend source & data
COPY backend/ ./backend/
COPY data/ ./data/

# Copy built frontend assets from Stage 1 into frontend/dist
COPY --from=frontend-builder /app/frontend/dist ./frontend/dist

# Pre-seed initial database with 150 customers and AI opportunities
RUN python backend/seed.py

# Default port (Cloud hosts like Render/Railway pass $PORT dynamically)
ENV PORT=8000
EXPOSE 8000

# Run FastAPI unified server
CMD ["sh", "-c", "uvicorn backend.app.main:app --host 0.0.0.0 --port ${PORT:-8000}"]
