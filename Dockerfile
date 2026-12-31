FROM nginx:stable-alpine
COPY index.html /usr/share/nginx/html/index.html
COPY assets/ /usr/share/nginx/html/assets/
COPY development-nginx.conf.template /etc/nginx/templates/default.conf.template
