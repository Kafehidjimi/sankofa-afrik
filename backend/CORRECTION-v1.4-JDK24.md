# Correction v1.4 — JDK 24

Cette version corrige l'erreur :

```txt
Could not create task ':test'
Type T not present
```

Cause : l'ancien wrapper Gradle 8.13 n'est pas compatible pour exécuter Gradle avec Java 24.

Corrections :

- Gradle Wrapper mis à jour en `8.14.3`.
- Quarkus analytics désactivé pour éviter le prompt interactif.
- Compilation Java/Kotlin conservée en target Java 21 pour garder la compatibilité Quarkus/Kotlin.
- Ajout du script `RUN-BACKEND-JDK24.ps1`.

Commande recommandée :

```powershell
cd backend
.\RUN-BACKEND-JDK24.ps1
```

Si vous aviez déjà l'ancien dossier, supprimez-le complètement avant d'extraire ce ZIP afin d'éviter de conserver l'ancien wrapper Gradle 8.13.
