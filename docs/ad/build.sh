#!/bin/sh
# Makes docs/assets/peeparr-ad.mp4 (1920x1080) and peeparr-ad.gif (README).
#
# Run in a container with the repo at /app and a scratch folder at /work:
#   docker run --rm --shm-size=1g -v "$PWD":/app -v /tmp/ad:/work -w /work node:22-bookworm-slim sh /app/docs/ad/build.sh
#
# (Debian rather than Alpine: Debian's Chromium has SwiftShader, the software
# WebGL the 3D needs.)
#
# 1. Builds the web app, and stand-in pictures and clips (media.sh).
# 2. Records Peeparr on a desktop and a phone, one journey from signing in to
#    watching (record.mjs), against a stand-in server that plays Stash and
#    Whisparr.
# 3. Plays those recordings on 3D phones and a laptop (three.js), in short
#    shots with a line of type each (compose3d.html, render3d.mjs), and
#    encodes them, with a soundtrack made to fit the cuts (soundtrack.py).
set -e
apt-get update -qq && DEBIAN_FRONTEND=noninteractive apt-get install -y -qq --no-install-recommends \
  chromium ffmpeg python3 fonts-inter fonts-dejavu-core fonts-noto-core >/dev/null
cd /app && corepack enable && pnpm install --frozen-lockfile --filter sp-web --filter . && pnpm --filter sp-web build
mkdir -p /pw /work/node_modules && cd /pw && npm init -y >/dev/null && npm i --silent playwright-core three@0.187
ln -sfn /pw/node_modules/playwright-core /work/node_modules/playwright-core
ln -sfn /pw/node_modules/three /work/node_modules/three
cp /app/docs/ad/*.mjs /app/docs/ad/compose3d.html /app/docs/ad/soundtrack.py /work/ && cp /app/docs/assets/logo.svg /work/logo.svg
cd /work && sh /app/docs/ad/media.sh
node record.mjs
node render3d.mjs
python3 soundtrack.py cues.json soundtrack.wav
ffmpeg -loglevel error -y -framerate 30 -i frames/%05d.jpg -i soundtrack.wav -c:v libx264 -preset slow -crf 19 -pix_fmt yuv420p \
  -c:a aac -b:a 192k -shortest -movflags +faststart /app/docs/assets/peeparr-ad.mp4
# The README's GIF (no sound; kept under GitHub's 10 MB).
F="fps=12,scale=640:-2:flags=lanczos"
ffmpeg -loglevel error -y -i /app/docs/assets/peeparr-ad.mp4 -vf "$F,palettegen=max_colors=128:stats_mode=diff" p.png
ffmpeg -loglevel error -y -i /app/docs/assets/peeparr-ad.mp4 -i p.png -lavfi "$F[x];[x][1:v]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle" /app/docs/assets/peeparr-ad.gif
ls -la /app/docs/assets/peeparr-ad.*
