FROM node:20-alpine AS base
WORKDIR /app

# Production dependencies only
COPY backend/package*.json ./backend/
RUN cd backend && npm ci --omit=dev && npm cache clean --force

# Copy application source and database scripts
COPY backend/src ./backend/src
COPY frontend ./frontend
COPY database ./database

# Non-root user for security
RUN addgroup -S tripzen && adduser -S tripzen -G tripzen \
  && chown -R tripzen:tripzen /app
USER tripzen

ENV NODE_ENV=production
ENV PORT=3000
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 3000) + '/api/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "backend/src/server.js"]
