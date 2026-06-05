# Stage 1: build
FROM node:20-alpine AS builder

ARG VITE_APP_NAME
ARG VITE_API_URL
ARG VITE_DEBUG_STORE
ENV VITE_APP_NAME=$VITE_APP_NAME
ENV VITE_API_URL=$VITE_API_URL
ENV VITE_DEBUG_STORE=$VITE_DEBUG_STORE

WORKDIR /app

COPY package.json yarn.lock .yarnrc.yml ./
RUN corepack enable && yarn install --immutable

COPY . .
RUN yarn build

# Stage 2: runtime (static)
FROM nginx:1.27-alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf

COPY --from=builder /app/build /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
