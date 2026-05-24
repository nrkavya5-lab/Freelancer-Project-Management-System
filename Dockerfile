FROM node:20-alpine

WORKDIR /app

COPY server/package*.json ./server/
COPY client/package*.json ./client/

RUN cd server && npm ci --only=production
RUN cd client && npm ci && npm run build

COPY server/ ./server/
COPY client/dist/ ./client/dist/

EXPOSE 5000

ENV NODE_ENV=production
CMD ["node", "server/app.js"]
