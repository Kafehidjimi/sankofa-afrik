# SANKOFA AFRIK Backend MVP

Backend Quarkus/Kotlin conforme à l'architecture MVC/DDD inspirée de `sygidop-core`.

## Démarrage

```bash
createdb sankofa
./gradlew quarkusDev
```

API Swagger : http://localhost:8080/q/swagger-ui

## Endpoints MVP

- `GET /api/properties`
- `GET /api/properties/marketplace`
- `GET /api/properties/{id}`
- `POST /api/properties`
- `PUT /api/properties/{id}`
- `DELETE /api/properties/{id}`


## Important Windows / Java

Le backend Quarkus est prévu pour Java 21. Si vous voyez l'erreur Gradle `Type T not present` sur la tâche `:test`, vérifiez la version Java utilisée par Gradle :

```powershell
java -version
.\gradlew.bat -version
```

Si Java affiché est supérieur à 21, installez ou sélectionnez JDK 21 puis relancez :

```powershell
$env:JAVA_HOME="C:\Program Files\Java\jdk-21"
$env:Path="$env:JAVA_HOME\bin;$env:Path"
.\gradlew.bat --stop
.\gradlew.bat clean quarkusDev
```

La v1.3 force Gradle Wrapper 8.14.3 et désactive l'analytics Quarkus pour éviter la question interactive au démarrage.
