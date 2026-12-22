#!/bin/bash
cd "$(dirname "$0")" || exit
node prepare.mjs
mvn -B -ntp -q package 2>&1 | tail -5; ls -la target/*.jar
for f in Dockerfile Dockerfile.exercise; do
  echo "=== $f"; docker build -q -f $f -t shop:$f . || docker build --progress=plain -f $f . 2>&1 | tail -40
  docker image inspect shop:$f --format 'size {{.Size}}'
  docker run -d --name app1 -m 512m -p 8080:8080 shop:$f >/dev/null
  for i in $(seq 100); do curl -sf localhost:8080/hello && break; sleep 0.2; done; echo
  docker logs app1 2>&1 | grep -E "Started|WARN|warning|aot|AOT" | cut -c1-300
  docker exec app1 id; /usr/bin/time -f "stop took %es" docker stop app1 >/dev/null; docker inspect app1 --format 'exit code {{.State.ExitCode}}'; docker rm app1 >/dev/null
done
echo "=== is the cache really used? AOTMode=on refuses to start without it"
docker run --rm -m 512m --entrypoint java shop:Dockerfile -XX:AOTCache=app.aot -XX:AOTMode=on -XX:MaxRAMPercentage=75 -Dspring.context.exit=onRefresh -jar application.jar 2>&1 | tail -4 | cut -c1-300
echo "=== start times: five starts each"
for i in 1 2 3 4 5; do docker run --rm -m 512m --entrypoint java shop:Dockerfile -XX:AOTCache=app.aot -XX:MaxRAMPercentage=75 -Dspring.context.exit=onRefresh -Xlog:startuptime -jar application.jar 2>&1 | grep -c . >/dev/null; done
t() { for i in 1 2 3 4 5; do docker run -d --name t1 -m 512m "$@" >/dev/null; for j in $(seq 200); do docker logs t1 2>&1 | grep -q "Started Shop" && break; sleep 0.1; done; docker logs t1 2>&1 | grep -oE "Started ShopApplication in [0-9.]+ seconds \(process running for [0-9.]+\)"; docker rm -f t1 >/dev/null; done; }
echo "with the cache:"; t shop:Dockerfile
echo "without:"; t shop:Dockerfile.exercise
echo "=== a small change in the code, built again"
echo "// changed" >> src/main/java/com/example/shop/ShopApplication.java; mvn -B -ntp -q package 2>&1 | tail -3
docker build --progress=plain -t shop:again . 2>&1 | grep -E "CACHED|^#[0-9]+ \[" | head -30
echo "=== layers"; docker history shop:Dockerfile --format '{{.Size}} {{.CreatedBy}}' | cut -c1-140 | head -14
exit 0
