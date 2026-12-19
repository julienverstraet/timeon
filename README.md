# Time'On

Montrer le temps : **combien de temps il reste**, **ce qui vient après**, et —
si on l'allume — **dans quel ordre se déroule la journée**. Sans rien à lire,
sans rien à installer.

→ <https://julienverstraet.github.io/timeon/>

Troisième application de la suite **Com'Pass**, après
[Pictool](https://julienverstraet.github.io/pictool/) (fabriquer et imprimer
des supports visuels) et [Com'On](https://julienverstraet.github.io/comon/)
(parler avec des pictogrammes), et avant
[Calm'On](https://julienverstraet.github.io/calmon/) (jouer du bout des
doigts).

## Ce que ça fait

Les minuteurs disent combien de temps. Ils ne disent jamais quoi ensuite.
C'est tout l'écart que cette application comble : **au centre du cadran, le
pictogramme de ce qui vient après**.

- **Des durées préparées, pas tapées.** On règle une fois pour toutes trois à
  six durées, chacune avec son pictogramme, son mot et son signal de fin.
  Ensuite, il suffit d'appuyer dessus.
- **La durée choisie occupe toujours le cercle entier.** Une minute fait un
  tour complet, comme une heure : une seule forme visuelle, la même à chaque
  fois.
- **L'ordre des boutons ne change jamais.** Aucun tri par fréquence d'usage :
  le geste doit être le même à chaque fois.
- **Pas de zoom par double tape sur un iPhone.** Deux tapes rapprochées
  grossissent l'écran autour du point touché — or un minuteur se règle à
  petits coups : plus une minute, plus une minute, et c'est un double-tape.
  `touch-action: manipulation` retire ce seul geste et conserve le zoom à deux
  doigts, qui reste la façon de grossir. La même règle est dans les cinq
  applications. Au passage, le panneau de réglage tient maintenant dans la
  zone sûre de l'écran — il passait sous l'encoche et sous la barre
  d'accueil — et ses champs s'écrivent en seize pixels au doigt, en dessous de
  quoi iOS zoome d'office sur le champ touché.
- **Le signal de fin se choisit** : silence et disque vide, son doux, ou
  vibration là où l'appareil vibre — l'option est masquée ailleurs, plutôt
  que de proposer un réglage sans effet. Une alarme sonore est une agression
  sensorielle pour une partie des personnes concernées.
- **Un décompte en chiffres, en option.** Décoché par défaut, et réglé une
  fois pour l'application entière — savoir lire des chiffres est une
  propriété de la personne, pas de l'activité. Il s'affiche **sous** le disque
  et sous le mot, jamais dans le cadran : le centre appartient au
  pictogramme. Il n'est jamais récité par un lecteur d'écran.
- **Aucun clignotement**, nulle part — ni pour le risque de crise
  d'épilepsie, ni pour la charge sensorielle.
- **Pas de pause**, volontairement : un minuteur qu'on met en pause apprend
  que le temps est négociable, ce qui défait ce à quoi il sert.

## La journée, en option

Un second écran, **décoché par défaut**. Il ne répond pas à la même question
que le minuteur : celui-ci dit combien de temps, celui-là dit **dans quel
ordre**. La plupart des activités d'une journée n'ont d'ailleurs pas de durée
fixe — « on mange, puis on sort » n'est pas un minuteur.

- **Les étapes en rangée**, pictogramme et mot, en trois niveaux nommés :
  « maintenant » en grand, « après » juste derrière, « ensuite » plus discret.
  Chaque niveau se distingue par plusieurs signes à la fois — contour,
  épaisseur, fond, taille — et jamais par la seule couleur. Une étape finie
  quitte la rangée, comme sur un planning de papier.
- **Le même vocabulaire que les minuteurs.** La journée se compose à partir
  des activités déjà préparées, et une activité peut n'avoir aucune durée.
- **Toucher l'étape courante lance son minuteur**, quand elle en a un : c'est
  le même écran de minuteur, inchangé. Au bout du temps, l'étape est marquée
  faite et le bouton dit **« Suivant »** — il ramène à la journée, l'étape
  d'après en « maintenant ». Il n'interrompt rien : il n'apparaît qu'une fois
  le temps écoulé. Un minuteur arrêté en cours de route, lui, ne marque
  aucune étape.
- **Une étape sans durée se marque faite sur place**, sans quitter l'écran.
  Les deux chemins retombent donc au même endroit, la journée : un seul
  repère à tenir, et jamais la question de savoir où l'on en est.
- **Deux boutons au plus**, et à chaque moment un seul a du sens. « Revenir en
  arrière » pendant la journée, qui défait la dernière étape — on se trompe de
  case, et c'est normal. **« Revoir la journée entière »** une fois arrivé à
  « fini », qui ramène la rangée complète d'un seul appui au lieu de défaire
  étape par étape. Composer la journée est un réglage, pas un geste du
  quotidien : c'est dans le panneau de réglage, avec l'interrupteur.
- **L'ordre est gardé d'un jour à l'autre**, et seules les coches repartent de
  zéro : ce qui est quotidien, c'est l'avancement, pas l'ordre.
- **À la fin : « fini »**, et rien d'autre. Aucune félicitation, aucun score,
  aucune série. Se repérer dans sa journée n'est pas une performance.
- **Ni heures ni semaine** : une séquence est un ordre, pas un horaire.
  Annoncer « 14 h 00 » apporterait le retard, le décalage, et la frustration
  de l'heure promise puis non tenue.
- **Éteinte, rien ne change** : l'accueil est au millimètre celui d'avant.

## Vie privée

- **Rien à installer** : une page, ouverte dans un navigateur.
- **Aucun compte**, aucun identifiant, aucune inscription.
- **Aucune donnée ne sort de l'appareil** : pas de traceur, pas de mesure
  d'audience, pas de serveur. Les durées réglées, les images de pictogrammes,
  la journée composée et le thème sont dans le `localStorage` du navigateur,
  et nulle part ailleurs. Un bouton « Tout effacer » les retire d'un coup.
- **Aucune publicité**, et une seule dépendance extérieure assumée : l'API
  ARASAAC, pour chercher les pictogrammes. Elle n'est sollicitée qu'au moment
  du réglage, et ne reçoit que des mots de vocabulaire.

Le réglage a besoin d'Internet ; **le minuteur en marche n'en a pas besoin**,
parce que l'image du pictogramme est enregistrée sur l'appareil au moment du
choix.

## Pictogrammes

Les pictogrammes sont l'œuvre de **Sergio Palao** pour
[ARASAAC](https://arasaac.org), qui les distribue sous licence
**CC BY-NC-SA** pour le gouvernement d'Aragon.

## Les fichiers

| | |
|---|---|
| `index.html` | les trois écrans et les trois panneaux |
| `css/app.css` | la feuille de style, thème sombre d'abord |
| `js/arasaac.js` | la banque de pictogrammes, reprise et simplifiée de Pictool |
| `js/memoire.js` | ce qui est gardé sur l'appareil, et rien ailleurs |
| `js/signal.js` | le signal de fin : silence, son doux, vibration |
| `js/minuteur.js` | le temps qui passe — horodatage absolu, verrou d'écran |
| `js/reglage.js` | préparer les durées |
| `js/journee.js` | la séquence : maintenant, après, et la suite |
| `js/app.js` | les écrans, et ce qui les relie |

Aucune étape de construction, aucun cadriciel, aucune dépendance. Du
JavaScript simple, un fichier par sujet.

Pour essayer en local dans les mêmes conditions qu'une mise en ligne :

```
powershell -ExecutionPolicy Bypass -File tools\serve.ps1
```

puis ouvrir <http://localhost:8101/>. L'application fonctionne aussi en
ouvrant `index.html` directement.

## Mise en ligne

`git push` sur `main` : GitHub Pages publie tout seul.

**À ne pas oublier** : GitHub Pages sert les fichiers avec
`Cache-Control: max-age=600`. Sans numéro de version, une mise en ligne
s'affiche cassée pendant dix minutes pour qui a déjà visité le site. Donc
`?v=N` sur la feuille de style **et sur tous les scripts**, le même numéro
partout, incrémenté d'un coup à chaque mise en ligne.

## Licence

Le code de ce dépôt est sous licence **MIT**, au nom de Julien Verstraet — voir
[LICENSE](LICENSE). N'importe qui peut l'utiliser, l'héberger, le modifier et le
redistribuer, sans rien demander ni rien devoir ; en contrepartie il est fourni
sans garantie.

Time'On n'embarque **aucune bibliothèque tierce** : tout le code de ce dépôt est
couvert par cette licence, sans exception.

Les pictogrammes, eux, ne le sont pas. Ils restent sous **CC BY-NC-SA** — voir
la section [Pictogrammes](#pictogrammes) ci-dessus. L'application n'en contient
aucun : elle les télécharge au moment où elle les affiche.
