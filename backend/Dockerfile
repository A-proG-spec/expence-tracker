FROM node:24-bookworm-slim AS deps

WORKDIR /app

ENV NODE_ENV=production

COPY package*.json ./

RUN npm ci --omit=dev

# Stage 2: Generate Prisma Client and compile TypeScript
FROM deps AS build

COPY prisma ./prisma
COPY prisma.config.ts ./
COPY tsconfig.json ./
COPY src ./src

# Prisma 7 config expects DATABASE_URL during generation
ENV DATABASE_URL="postgresql://expense_user:local_dev_password@localhost:5432/expense_tracker?schema=public"

RUN npx prisma generate
RUN npm run build


# Stage 3: Prepare a migration image
# Keeps Prisma CLI available for running migrations
FROM deps AS migrate

COPY prisma ./prisma
COPY prisma.config.ts ./

ENV DATABASE_URL="postgresql://expense_user:local_dev_password@db:5432/expense_tracker?schema=public"

CMD ["npx", "prisma", "migrate", "deploy"]


# Stage 4: Install production dependencies only
FROM node:24-bookworm-slim AS prod-deps

WORKDIR /app

COPY package*.json ./

RUN HUSKY=0 npm ci --omit=dev


# Stage 5: Final production image
FROM node:24-bookworm-slim AS runtime

WORKDIR /app

ENV NODE_ENV=production

COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/src/generated/prisma ./src/generated/prisma
COPY package.json ./

EXPOSE 5000

CMD ["node", "dist/server.js"]