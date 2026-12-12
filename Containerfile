FROM docker.io/library/node:24-alpine
WORKDIR /app
COPY --chown=node:node package.json server.js healthcheck.js index.html ./
ENV HOST=0.0.0.0 PORT=8000
USER node
EXPOSE 8000
CMD ["node", "server.js"]
