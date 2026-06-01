# Build stage for frontend
FROM node:18-alpine AS frontend-builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy frontend source
COPY . .

# Build frontend
RUN npm run build

# Production stage
FROM node:18-alpine

WORKDIR /app

# Install sqlite3 dependencies
RUN apk add --no-cache python3 make g++

# Copy package files
COPY package*.json ./

# Install only production dependencies
RUN npm ci --only=production

# Copy backend source
COPY server ./server

# Copy built frontend from builder stage
COPY --from=frontend-builder /app/dist ./dist

# Create data directory for database
RUN mkdir -p data

# Expose port
EXPOSE 3001

# Set environment to production
ENV NODE_ENV=production
ENV DB_PATH=/app/data/homelab.db
ENV SESSION_SECRET=homelab-manager-secret-key-change-me

# Start the application
CMD ["node", "server/index.js"]
