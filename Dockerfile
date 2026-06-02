FROM node:22-alpine AS build
RUN apk add --no-cache libc6-compat
WORKDIR /app
COPY package*.json ./
RUN npm ci --registry=https://registry.npmjs.org/
COPY . .
RUN npm run build
RUN npm prune --omit=dev --registry=https://registry.npmjs.org/

FROM node:22-alpine AS release
RUN apk add --no-cache libc6-compat
WORKDIR /app
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/package.json ./
ENV NODE_ENV=production
EXPOSE 3000
CMD ["sh", "-c", "node dist/shared/infrastructure/database/run-migrations.js && node dist/main.js"]
