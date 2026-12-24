#!/bin/bash
# The JavaScript examples of the lessons, with the newest packages.
# Needs PostgreSQL at DATABASE_URL, and Docker for the storage of the photos.
source "$(dirname "$0")/prepare.sh"
cd node || exit 1
npm install --no-fund express@5 pg zod jose helmet express-rate-limit @aws-sdk/client-s3 @aws-sdk/s3-request-presigner || exit 1
npm ls --depth=0

mkdir -p storage && chmod 777 storage
docker run -d -p 9000:7070 -v "$PWD/storage:/data" -e ROOT_ACCESS_KEY=minioadmin -e ROOT_SECRET_KEY=minioadmin versity/versitygw:latest posix /data
sleep 5

part "Node.js lessons" timeout 180 node --test --test-reporter=spec basics.test.mjs
part "Mobile lessons" env S3=http://localhost:9000 timeout 180 node --test --test-reporter=spec mobile.test.mjs
exit $failed
