FROM maven:3.9-eclipse-temurin-21-alpine AS build
WORKDIR /app
COPY pom.xml .
COPY src src
RUN --mount=type=cache,target=/root/.m2 mvn -B -ntp package -DskipTests
# Hibernate, Tomcat et MySQL chargent aussi des modules par réflexion.
RUN apk add --no-cache binutils && jlink \
    --add-modules java.base,java.compiler,java.desktop,java.instrument,java.management,java.naming,java.rmi,java.security.jgss,java.sql,java.xml,jdk.crypto.ec,jdk.unsupported,jdk.management,jdk.zipfs \
    --strip-debug --no-man-pages --no-header-files --compress=2 --output /runtime

FROM alpine:3.23
RUN apk add --no-cache libstdc++ zlib ca-certificates
WORKDIR /app
COPY --from=build /runtime /opt/java
COPY --from=build /app/target/product-api-spring-1.0.jar app.jar
USER 10001
EXPOSE 8080
ENTRYPOINT ["/opt/java/bin/java","-jar","/app/app.jar"]
