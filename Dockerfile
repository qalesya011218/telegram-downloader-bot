FROM node:22-alpine

WORKDIR /app

RUN apk add --no-cache \
  yt-dlp \
  ffmpeg \
  python3 \
  py3-pip \
  && pip3 install --break-system-packages --no-cache-dir yt-dlp \
  && rm -rf /var/cache/apk/*

COPY package*.json ./
RUN npm ci --only=production

COPY . .

RUN mkdir -p downloads temp logs

ENV NODE_ENV=production

CMD ["node", "src/app.js"]
