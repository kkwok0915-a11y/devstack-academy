#!/bin/bash
# Compiles and tests the Java code of the lessons. Never stops at an error, so that one run shows everything.
cd "$(dirname "$0")" || exit
node extract.mjs
./scripts.sh
psql -h localhost -U postgres -q -c "CREATE DATABASE shop_i2"
AWS=$(curl -s https://repo1.maven.org/maven2/software/amazon/awssdk/bom/maven-metadata.xml | grep -oP '(?<=<release>)[^<]+'); echo "AWS SDK $AWS"
sed -i "s#<version>2.40.0</version>#<version>$AWS</version>#" pom.xml
MVN="timeout 700 mvn -B -ntp -q"

for m in basics secure modules; do
  echo "##### $m"; $MVN -pl $m test > /tmp/$m.txt 2>&1; echo "exit $?"
  grep -E "LESSON|Tests run|<<<|COMPILATION|\.java:\[|BUILD" /tmp/$m.txt | cut -c1-500 | head -120
  echo "--- summary"; sed -n '/Results:/,$p' /tmp/$m.txt | cut -c1-700 | head -60
done

echo "##### modules, broken on purpose (in copies)"
cp -r modules broken1; cp modules/broken/UsesInside.java.txt broken1/src/main/java/com/example/shop/users/UsesInside.java
cp -r modules broken2; cp modules/broken/NotAllowed.java.txt broken2/src/main/java/com/example/shop/notifications/NotAllowed.java
for b in broken1 broken2; do
  $MVN -f $b/pom.xml test > /tmp/$b.txt 2>&1
  echo "--- $b"; grep -iE "module '|violat|depends on" /tmp/$b.txt | sort -u | cut -c1-500 | head -6
done
echo "diagrams:"; find modules/target -name "*.puml" -o -name "*.adoc" | head

echo "##### both servers"
mkdir -p /tmp/s3data && chmod 777 /tmp/s3data
docker run -d --name s3a -p 9000:7070 -v /tmp/s3data:/data -e ROOT_ACCESS_KEY=minioadmin -e ROOT_SECRET_KEY=minioadmin versity/versitygw:latest posix /data >/dev/null 2>&1
docker run -d --name s3b -p 9001:9000 -e RUSTFS_ACCESS_KEY=minioadmin -e RUSTFS_SECRET_KEY=minioadmin rustfs/rustfs:latest /data >/dev/null 2>&1
$MVN -pl secure -DskipTests package spring-boot:repackage > /tmp/package.txt 2>&1; tail -5 /tmp/package.txt; ls -la secure/target/*.jar
JAR=$PWD/secure/target/secure-1.jar
cd ../node && npm install express@5 pg zod jose @aws-sdk/client-s3 2>&1 | tail -1
for port in 9000 9001; do
  node -e "import('@aws-sdk/client-s3').then(async ({S3Client,CreateBucketCommand})=>{const s=new S3Client({endpoint:'http://localhost:$port',region:'us-east-1',forcePathStyle:true,credentials:{accessKeyId:'minioadmin',secretAccessKey:'minioadmin'}});await s.send(new CreateBucketCommand({Bucket:'shopping-photos'}));console.log('bucket')}).catch(e=>console.log(e.name))"
done
S3=http://localhost:9000 timeout 150 node compare.mjs $JAR 2>&1 | cut -c1-900
echo "##### the other storage"
S3=http://localhost:9001 timeout 150 node compare.mjs $JAR 2>&1 | grep PHOTO | cut -c1-900
exit 0
