# Lancer le backend SANKOFA AFRIK avec JDK 24
# Important : cette version utilise Gradle Wrapper 8.14.3, compatible avec l'exécution sous Java 24.

java -version
.\gradlew.bat -version
.\gradlew.bat --stop
.\gradlew.bat clean quarkusDev
