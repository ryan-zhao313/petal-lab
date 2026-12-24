FROM node:22-bookworm

RUN npm install -g @anthropic-ai/claude-code \
  && npx --yes playwright install-deps chromium \
  && mkdir -p /work/node_modules /home/node/.claude /home/node/.cache \
  && chown -R node:node /work /home/node

# The overnight script checks this, so it can't run loose on a real machine.
ENV PETALLAB_SANDBOX=1 \
    CLAUDE_CONFIG_DIR=/home/node/.claude \
    GIT_TERMINAL_PROMPT=0

USER node
WORKDIR /work
RUN git config --global --add safe.directory /work
