# Stage 1: Build the React + Vite application
FROM node:22-alpine AS builder

WORKDIR /app

# Install dependencies using lockfile for reproducible builds
COPY package.json package-lock.json* ./
RUN npm ci --no-audit --no-fund

# Copy application source
COPY . .

# Allow passing backend API URL at image build time
ARG VITE_API_BASE_URL=http://localhost:8080
ENV VITE_API_BASE_URL=${VITE_API_BASE_URL}

# Build production bundle into /app/dist
RUN npm run build

# Stage 2: Serve static bundle with Nginx
FROM nginx:1.27-alpine AS runtime

# Remove default Nginx site config and copy custom SPA config
RUN rm -f /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy compiled static assets from builder stage
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD wget --quiet --tries=1 --spider http://127.0.0.1/healthz || exit 1

CMD ["nginx", "-g", "daemon off;"]
