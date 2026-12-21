FROM eclipse-temurin:17-jre-jammy
WORKDIR /app
COPY target/*.jar app.jar
EXPOSE 4000
ENTRYPOINT ["sh", "-c", "java ${JAVA_OPTS} -jar app.jar"]
