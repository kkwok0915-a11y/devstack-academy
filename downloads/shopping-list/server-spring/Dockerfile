FROM maven:3-eclipse-temurin-25 AS build
WORKDIR /app
COPY pom.xml .
RUN mvn -B -q dependency:go-offline
COPY src ./src
RUN mvn -B -q package

FROM eclipse-temurin:25-jre
WORKDIR /app
COPY --from=build /app/target/server.jar .
USER nobody
EXPOSE 8080
CMD ["java", "-jar", "server.jar"]
