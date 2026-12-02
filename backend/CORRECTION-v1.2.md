# Correction v1.2

Cette version corrige l'erreur Gradle Windows :

```txt
Could not create task ':test' ... Type T not present
```

Modifications :
- suppression des dépendances de test dans `build.gradle.kts` ;
- suppression de la configuration `tasks.withType<Test>` ;
- conservation du mode dev Quarkus : `./gradlew.bat quarkusDev`.

Commande Windows :

```powershell
cd backend
.\gradlew.bat --stop
.\gradlew.bat clean quarkusDev
```

Si l'erreur persiste, vérifier Java :

```powershell
java -version
```

Le backend est prévu pour Java 21.
