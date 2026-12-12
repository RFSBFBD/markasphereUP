# ---------- build ----------
FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json* ./
# argon2 needs build tools on alpine; keep them in this stage only.
RUN apk add --no-cache --virtual .build python3 make g++ \
 && npm install --omit=dev \
 && apk del .build

# ---------- run ----------
FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=deps /app/node_modules ./node_modules
COPY package.json ./
COPY schema ./schema
COPY src ./src
RUN mkdir -p /data/uploads && addgroup -S app && adduser -S app -G app \
 && chown -R app:app /data /app
USER app
EXPOSE 3000
# migrate + seed run on boot so a fresh volume is usable immediately;
# both are idempotent.
CMD ["sh", "-c", "npm run migrate && node src/cli/seed.js && node src/server.js"]
