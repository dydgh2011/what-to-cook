FROM node:22-bookworm-slim AS dependencies
WORKDIR /app
COPY package.json yarn.lock ./
RUN --mount=type=cache,target=/usr/local/share/.cache/yarn \
    yarn install --frozen-lockfile --non-interactive --production

FROM dependencies AS build
RUN --mount=type=cache,target=/usr/local/share/.cache/yarn \
    yarn install --frozen-lockfile --non-interactive --production=false
COPY tsconfig*.json nest-cli.json ./
COPY src/ src/
RUN yarn build && find dist -type f \( -name '*.map' -o -name '*.d.ts' \) -delete

FROM node:22-bookworm-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production HOST=0.0.0.0 PORT=3000
COPY --from=dependencies /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY public/ public/
COPY views/ views/
RUN mkdir user_files && chown node:node user_files
COPY --chown=node:node user_files/default-cover-picture.png user_files/default-user-profile.png user_files/default-thumnail.png ./user_files/
USER node
EXPOSE 3000
CMD ["node", "dist/main.js"]
