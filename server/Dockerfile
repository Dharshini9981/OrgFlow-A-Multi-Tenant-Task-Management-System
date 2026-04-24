# Start from official Node image
FROM node:18-alpine

# Set working directory inside the container
WORKDIR /app

# Copy package files first (for layer caching — if packages didn't change, skip reinstall)
COPY package*.json ./

# Install production dependencies only
RUN npm install --production

# Copy the rest of the server code
COPY . .

# Expose the port Express runs on
EXPOSE 5000

# Start the server
CMD ["node", "index.js"]