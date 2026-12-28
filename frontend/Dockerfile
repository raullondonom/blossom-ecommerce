FROM node:24-alpine AS build
WORKDIR /build
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
# Nginx forwards /api, so the same build works on any address
ENV VITE_API_URL=/api
RUN npm run build

FROM nginx:1.30-alpine
# Nginx runs without root, so it needs its own folders
RUN chown -R nginx /var/cache/nginx /run
USER nginx
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /build/dist /usr/share/nginx/html
EXPOSE 8080
