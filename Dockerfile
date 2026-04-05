FROM node:20-alpine
WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm install

# Copy everything (including source code)
COPY . .

# Expose the port
EXPOSE 3000

# Run in development mode (using ts-node, tsx, or npm run dev)
CMD ["npm", "run", "dev"]