FROM node:20-alpine

WORKDIR /app

# Install dependencies first (layer caching)
COPY package*.json ./
RUN npm ci --only=production

# Copy app source
COPY server.js ./
COPY public/ ./public/

# Non-root user for security
RUN addgroup -S apex && adduser -S apex -G apex
USER apex

EXPOSE 3000

ENV NODE_ENV=production

CMD ["node", "server.js"]
