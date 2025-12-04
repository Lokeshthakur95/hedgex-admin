FROM node:20-slim

RUN apt-get update && apt-get install -y \
    ffmpeg \
    && rm -rf /var/lib/apt/lists/*

RUN npm install -g pnpm
ENV PNPM_ENABLE_PREFER_FROZEN_LOCKFILE=false

WORKDIR /usr/src/app

COPY package.json ./
RUN pnpm install --no-frozen-lockfile

COPY . .

EXPOSE 8100

CMD ["pnpm", "run", "start"]
