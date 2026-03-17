# Stage 1: Build the React App
FROM node:18-alpine AS builder

WORKDIR /app

# Copy package files first for better caching
COPY package*.json ./

RUN npm ci

# Copy source code
COPY . .

# Build the Vite project (build args for env vars)
ARG VITE_CLERK_PUBLISHABLE_KEY
ARG VITE_API_URL
ARG VITE_ADMIN_EMAIL

ENV VITE_CLERK_PUBLISHABLE_KEY=$VITE_CLERK_PUBLISHABLE_KEY
ENV VITE_API_URL=$VITE_API_URL
ENV VITE_ADMIN_EMAIL=$VITE_ADMIN_EMAIL

RUN npm run build

# Stage 2: Serve the app with Nginx
FROM nginx:alpine AS production

# Security: Add non-root user (nginx already has nginx user)
RUN chown -R nginx:nginx /usr/share/nginx/html

# Copy the build output
COPY --from=builder --chown=nginx:nginx /app/dist /usr/share/nginx/html

# Copy the custom Nginx configuration for React Router
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Add healthcheck
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost/ || exit 1

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
