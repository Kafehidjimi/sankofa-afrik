# ---- Étape 1 : compilation du backend ----
FROM eclipse-temurin:21-jdk AS build
WORKDIR /app
COPY gradlew settings.gradle.kts build.gradle.kts gradle.properties ./
COPY gradle ./gradle
RUN chmod +x gradlew && ./gradlew --no-daemon dependencies -q || true
COPY src ./src
RUN ./gradlew --no-daemon quarkusBuild -q

# ---- Étape 2 : image légère pour faire tourner le backend ----
FROM eclipse-temurin:21-jre
WORKDIR /app
# build.gradle.kts + src/main servent de repère au contrôleur d'upload pour trouver le dossier uploads
RUN mkdir -p /app/src/main /app/uploads && touch /app/build.gradle.kts
COPY --from=build /app/build/quarkus-app/ /app/quarkus-app/
COPY uploads/properties /app/uploads/properties
ENV PORT=8090
EXPOSE 8090
CMD ["java", "-jar", "/app/quarkus-app/quarkus-run.jar"]
