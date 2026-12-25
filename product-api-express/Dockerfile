FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
FROM node:20-alpine
WORKDIR /app
COPY --from=builder /app/node_modules ./node_modules
COPY *.js ./
COPY docs docs
ENV HOST=0.0.0.0
USER node
EXPOSE 3000
CMD ["node","app.js"]
