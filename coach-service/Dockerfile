FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY target/coach-service-1.0.0-SNAPSHOT.jar app.jar

# Create uploads directory
RUN mkdir -p /app/uploads/resumes

EXPOSE 8085
ENTRYPOINT ["java", "-jar", "app.jar"]
