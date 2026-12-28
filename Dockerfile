
# Stage 1: Build the React + Vite application
FROM node:22-alpine AS builder

WORKDIR /app

# Copy package files
COPY package.json package-lock.json ./

# Install dependencies
RUN npm ci

# Copy application source
COPY . .

# Build production bundle
RUN npm run build

EXPOSE 5173

CMD ["npm", "run", "preview"]
