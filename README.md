# Galop Royal

![Galop Royal](media/thumbnail.png)

Jeu Android en français avec courses de mots, dictée vocale, horde de trolls, neuf montures, vestiaire et listes créées par les parents.

[Télécharger Galop Royal 1.2](releases/Galop-Royal-v1.2.apk)

## Mise à jour sur Android

La version 1.2 vérifie le fichier update.json au lancement. Une version plus récente se télécharge automatiquement, puis Android demande de confirmer son installation. L’espace Parents permet aussi de lancer une vérification. Le téléphone doit autoriser Galop Royal à installer une application.

Les anciennes versions doivent recevoir une première installation de la version 1.2. Les prochaines mises à jour doivent garder le même identifiant d’application et la même clé de signature pour conserver les sauvegardes.

## Publier une version

Les sources Android et les assets du jeu se trouvent dans game/. Compiler les deux fichiers Java avec Android SDK 34, empaqueter les assets et signer l’APK avec la clé de signature originale conservée hors du dépôt. Augmenter versionCode, ajouter l’APK dans releases/ et modifier update.json avec sa version, son chemin relatif et son SHA-256. Publier les changements sur main.

La clé privée de signature et les sauvegardes des enfants sont conservées hors du dépôt.
