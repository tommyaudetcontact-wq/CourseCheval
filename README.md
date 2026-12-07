# Galop Royal

![Galop Royal](media/thumbnail.png)

Jeu Android en français avec courses de mots, dictée vocale, horde de trolls, neuf montures, vestiaire et listes créées par les parents.

[Télécharger Galop Royal 1.3](releases/Galop-Royal-v1.3-build7.apk)

## Refonte visuelle 1.3

Cavalières et créatures peintes dans le style de la vignette, avec six poses de course propres à chacune des neuf montures. Les tenues, coiffures, couronnes, bottes et tapis de selle ont des illustrations transparentes dont les couleurs suivent le vestiaire.

| En jeu | Vestiaire |
| --- | --- |
| ![Accueil du jeu](media/apercu-v1.3.png) | ![Vestiaire du jeu](media/vestiaire-v1.3.png) |

## Mise à jour sur Android

Le jeu vérifie la version publiée au lancement. Une version plus récente se télécharge automatiquement, puis Android demande de confirmer son installation. L’espace Parents permet aussi de lancer une vérification. Le téléphone doit autoriser Galop Royal à installer une application.

Les anciennes versions doivent recevoir une première installation de la version 1.2 ou ultérieure. Les prochaines mises à jour doivent garder le même identifiant d’application et la même clé de signature pour conserver les sauvegardes.

## Publier une version

Les sources Android et les assets du jeu se trouvent dans game/. Compiler les fichiers Java avec Android SDK 34, empaqueter les assets et signer l’APK avec la clé de signature originale conservée hors du dépôt. Augmenter versionCode, ajouter un nouvel APK avec un nom unique dans releases/ et modifier update.json avec sa version, son chemin relatif et son SHA-256. Publier les changements sur main.

À partir de la version 1.3, le manifeste et l’APK sont lus au même commit GitHub pour éviter un mélange de versions en cache.

La clé privée de signature et les sauvegardes des enfants sont conservées hors du dépôt. La provenance des nouveaux sprites est enregistrée dans game/assets/painted/manifest.json.
