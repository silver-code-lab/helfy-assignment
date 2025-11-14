FROM node:20-alpine
WORKDIR /app
COPY package.json ./
RUN npm install --quiet --omit=dev
COPY . .
CMD ["npm","start"]
