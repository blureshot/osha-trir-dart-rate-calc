FROM node:20-alpine
LABEL org.opencontainers.image.source="https://github.com/blureshot/osha-trir-dart-rate-calc" \
      org.opencontainers.image.description="OSHA TRIR, DART, LTIR and Severity Rate calculator from OSHA 300A cases and hours. Offline CLI." \
      org.opencontainers.image.licenses="MIT"
WORKDIR /app
COPY package.json LICENSE ./
COPY src ./src
COPY bin ./bin
USER node
ENTRYPOINT ["node", "/app/bin/osha-rate.js"]
CMD ["--help"]
