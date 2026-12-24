#!/bin/bash
# The Java examples of the lessons, with the newest Spring Boot 4, and then both servers of
# the mobile lessons side by side. Needs Java, Maven, Docker, and PostgreSQL on localhost.
source "$(dirname "$0")/prepare.sh"
cd spring || exit 1
newest() { curl -s "https://repo1.maven.org/maven2/$1/maven-metadata.xml" | grep -oP '(?<=<version>)[0-9.]+(?=</version>)' | grep "^$2" | sort -V | tail -1; }
use() { # what, group and artifact, main version, the version in pom.xml
  local version; version=$(newest "$2" "$3")
  echo "$1 ${version:?not found}"; perl -pi -e "s|<version>\Q$4\E</version>|<version>$version</version>|" pom.xml
}
use "Spring Boot" org/springframework/boot/spring-boot-starter-parent 4. 4.2.1
use "Spring Modulith" org/springframework/modulith/spring-modulith-bom 2. 2.2.0
use "AWS SDK" software/amazon/awssdk/bom 2. 2.40.0

node extract.mjs || exit 1
psql -h localhost -U postgres -q -c "CREATE DATABASE shop_i2"
maven() { timeout 900 mvn -B -ntp -q "$@"; }

scripts() { local ok=0; for d in scripts/*/; do echo "== $d"; (cd "$d" && java Main.java) || ok=1; done; return $ok; }
part "Java without Spring" scripts
part "Exam questions in Java" node ../questions.mjs java
part "Spring Boot lessons" maven -pl basics test
part "Security lessons" maven -pl secure test
part "Lesson about modules" maven -pl modules test

broken() { # The lesson promises that these two mistakes are found.
  cp -r modules broken && cp "modules/broken/$1.java.txt" "broken/src/main/java/com/example/shop/$2/$1.java"
  maven -f broken/pom.xml test > broken.txt 2>&1; local result=$?; rm -r broken
  [ $result != 0 ] && grep -q "Violations" broken.txt
}
part "A module that uses the inside of another one" broken UsesInside users
part "A module that uses one that is not allowed" broken NotAllowed notifications

mkdir -p storage && chmod 777 storage
docker run -d -p 9000:7070 -v "$PWD/storage:/data" -e ROOT_ACCESS_KEY=minioadmin -e ROOT_SECRET_KEY=minioadmin versity/versitygw:latest posix /data
maven -pl secure -DskipTests package spring-boot:repackage
server=$PWD/secure/target/secure-1.jar
cd ../node && npm install --no-fund express@5 pg zod jose @aws-sdk/client-s3
node -e "import('@aws-sdk/client-s3').then(({ S3Client, CreateBucketCommand }) => new S3Client({ endpoint: 'http://localhost:9000', region: 'us-east-1', forcePathStyle: true, credentials: { accessKeyId: 'minioadmin', secretAccessKey: 'minioadmin' } }).send(new CreateBucketCommand({ Bucket: 'shopping-photos' })))"
part "Both servers of the mobile lessons" env S3=http://localhost:9000 timeout 200 node compare.mjs "$server"
exit $failed
