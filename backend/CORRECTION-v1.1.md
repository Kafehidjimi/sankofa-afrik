# Correction v1.1

Correction appliquée : suppression du bloc `repositories { mavenCentral(); mavenLocal() }` dans `backend/build.gradle.kts`.

Cause : `settings.gradle.kts` utilise `RepositoriesMode.FAIL_ON_PROJECT_REPOS`, donc les repositories doivent être déclarés uniquement dans `settings.gradle.kts`.

Commande de démarrage backend :

```powershell
cd backend
.\gradlew.bat quarkusDev
```

ou Linux/macOS :

```bash
cd backend
./gradlew quarkusDev
```
