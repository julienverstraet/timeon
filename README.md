# Time’On

Time’On permet de préparer une journée visuelle et de lancer un minuteur. Ouvrir `index.html` dans un navigateur récent. Aucune installation ni compilation.

## Préparer une journée

1. Toucher les activités dans l’ordre souhaité ou choisir une journée type.
2. Utiliser **Créer** pour ajouter une activité avec un nom, une durée facultative et éventuellement un pictogramme ARASAAC. Pour modifier une seule occurrence, toucher sa carte dans la journée.
3. Utiliser **Démarrer**. La vue initiale montre l’activité en cours et la suivante.

Les étapes sans durée se valident avec **Terminé**. Les autres proposent **Commencer**. Arrêter le minuteur avant la fin laisse l’étape en cours. **Retour** permet de revenir à l’étape précédente.

Le menu de préparation **•••** permet de gérer les activités, d’imprimer la journée, de reprendre au début ou de vider la liste. Une modification de la bibliothèque ne change pas les étapes déjà préparées. Pour déplacer une étape, la faire glisser à la souris ou utiliser les commandes **Avant** et **Après** dans sa fiche.

Les journées types peuvent remplacer la préparation ou se combiner. Deux exemples sont intégrés. Les modèles personnels sont conservés d’une visite à l’autre.

## Accompagner

Pendant la journée, **Options** permet de remplacer une activité, d’insérer une pause de cinq minutes, de passer une étape ou de revenir à la préparation. Les réglages proposent une activité, deux activités ou toutes les étapes restantes. La protection demande un appui de deux secondes. Elle limite les gestes involontaires et ne constitue pas un contrôle d’accès.

Le minuteur peut aussi être lancé seul. Le signal est silencieux par défaut. La vibration et le plein écran dépendent de l’appareil. Le navigateur peut suspendre le décompte en arrière-plan. L’heure de fin permet de recalculer la durée restante au retour tant que la page reste chargée. Un minuteur en cours n’est pas repris après un rechargement.

## Conservation et confidentialité

Les activités, les journées types, la journée préparée, les réglages et le thème choisi sont conservés dans le navigateur (`localStorage`, clé `timeon.donnees`). Ils ne sont pas partagés entre appareils et il n’y a pas de compte. L’avancement de la journée repart du début chaque jour, la liste des étapes reste.

Si le navigateur refuse l’enregistrement, un bandeau le signale et la préparation reste utilisable tant que la page est ouverte. La navigation privée, le nettoyage des données du site ou une longue période sans visite peuvent effacer ce qui est conservé.

**Réglages**, puis **Mes données**, permet de tout effacer. Les données des autres applications Com’Pass ne sont pas touchées. Une impression ou un enregistrement PDF produit une copie indépendante.

Les préparations faites avant le 21 décembre 2026 sont reprises une fois, à la première ouverture. Les anciennes photos ne sont pas affichées. Elles restent dans le navigateur jusqu’à l’effacement.

La recherche en ligne transmet le terme saisi à ARASAAC puis demande les images correspondantes. Ne pas saisir de données personnelles. Seuls les pictogrammes ARASAAC sont proposés. Time’On n’enregistre que leur numéro. Leur premier chargement nécessite Internet, puis le navigateur peut garder les images en cache. En cas d’indisponibilité, les intitulés et le décompte restent utilisables. Le disque affiche au centre l’activité en cours, et l’activité suivante reste en dessous. Le minuteur libre conserve un disque sans pictogramme.

## Maintenance

Le code est réparti entre `index.html`, `css/app.css` et les scripts de `js/`. La conservation est dans `js/memoire.js`. Lors d’une publication, augmenter dans `index.html` le numéro `?v=` de chaque fichier modifié. Conserver les sauvegardes du projet en dehors du dépôt.

## Crédits

Conçu par Julien, éducateur spécialisé, avec Claude et ChatGPT. Code sous [licence MIT](LICENSE). Les pictogrammes téléchargés depuis [ARASAAC](https://arasaac.org) sont de Sergio Palao, propriété du gouvernement d’Aragon, sous licence CC BY-NC-SA. Conserver ces crédits lors de la diffusion des supports concernés.
