FROM oven/bun:1
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .
RUN bun --bun run build
# Run unprivileged; the app only reads the build and opens :3001.
USER bun
EXPOSE 3001
CMD ["bun", "server/index.ts"]
