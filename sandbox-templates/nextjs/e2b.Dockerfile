# Active Node.js LTS base image (replaces EOL node:21-slim)
FROM node:22-slim

# Install curl for healthcheck readiness probe
RUN apt-get update && apt-get install -y --no-install-recommends curl && apt-get clean && rm -rf /var/lib/apt/lists/*

COPY compile_page.sh /compile_page.sh
RUN chmod +x /compile_page.sh

# Install patched Next.js 15 LTS + Shadcn UI dependencies
WORKDIR /home/user/nextjs-app

RUN npx --yes create-next-app@15.5.31 . --yes
RUN npm install react@19.2.9 react-dom@19.2.9 --no-audit --no-fund

RUN npx --yes shadcn@2.6.3 init --yes -b neutral --force
RUN npx --yes shadcn@2.6.3 add --all --yes

# Move the Next.js app to /home/user and clean temporary folder
RUN cp -a /home/user/nextjs-app/. /home/user/ && rm -rf /home/user/nextjs-app
WORKDIR /home/user
