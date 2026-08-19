FROM nginx:alpine
COPY --chmod=644 index.html style.css script.js /usr/share/nginx/html/
COPY assets /usr/share/nginx/html/assets
