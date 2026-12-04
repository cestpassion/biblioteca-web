# ---------- Etapa 1: build do React ----------
FROM node:20-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY . .
# No container o front chama /api e o Nginx repassa para o backend (mesma origem, sem CORS)
ARG REACT_APP_API_URL=/api
ENV REACT_APP_API_URL=$REACT_APP_API_URL
RUN npm run build

# ---------- Etapa 2: Nginx servindo os arquivos estáticos ----------
FROM nginx:1.27-alpine

# A imagem do Nginx troca ${BACKEND_URL} pelo valor da variável ao iniciar o container
COPY nginx.conf /etc/nginx/templates/default.conf.template
COPY --from=build /app/build /usr/share/nginx/html

ENV BACKEND_URL=http://backend:8080
EXPOSE 80
