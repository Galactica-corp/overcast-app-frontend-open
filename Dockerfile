# Stage 1: Build
FROM node:24-alpine AS base

# Install pnpm
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable

WORKDIR /app

# Copy package files
COPY package.json pnpm-lock.yaml* ./

# Install dependencies
RUN pnpm install --frozen-lockfile

# Copy the rest of the application code
COPY . .
FROM base AS test
RUN pnpm run lint || true ; pnpm run check-types
FROM base AS build
# Build the application
RUN pnpm run build && find dist -type f \( -iname "*.css" -o -iname "*.js" -o -iname "*.html" -o -iname "*.json" -o -iname "*.svg" -o -iname "*.wasm" \) -print | xargs -n1 gzip -k --best

# Stage 2: Serve
FROM nginx:alpine AS prod

# Copy built files from the build stage
COPY --from=build /app/dist /usr/share/nginx/html

# Copy a custom nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
