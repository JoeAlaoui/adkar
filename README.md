# أذكاري — Adkar

Application web statique en arabe pour accompagner la lecture des adhkâr du matin et du soir, ainsi que le tasbih au quotidien.

> **Accéder à l’application : [joealaoui.github.io/adkar](https://joealaoui.github.io/adkar/)**

L’interface est en arabe et s’affiche de droite à gauche. Aucun compte ni service serveur n’est nécessaire : l’application fonctionne dans le navigateur et enregistre la progression localement.

## Fonctionnalités

- **Adhkâr du matin et du soir** : lecture guidée avec un compteur pour chaque invocation, le nombre de répétitions indiqué et le passage automatique à la suivante lorsqu’elle est terminée.
- **Index de la séance** : consulter la liste des invocations, revenir à l’une d’elles ou recommencer la séance.
- **Tasbih (مسبحة)** : choisir une formule, compter les répétitions et suivre les séries de 33 ainsi que le total du jour.
- **Suivi de la progression** : voir l’avancement des adhkâr et un aperçu des sept derniers jours depuis l’accueil.
- **Lecture personnalisable** : ajuster la taille du texte pendant une séance.
- **Navigation au clavier et au geste** : utiliser les flèches du clavier ou balayer le texte pour changer d’invocation; appuyer sur Espace ou Entrée pour compter.

La progression et les préférences sont conservées dans le stockage local du navigateur (`localStorage`). Les compteurs quotidiens sont remis à zéro au changement de jour.

## Lancer le projet en local

### Prérequis

- Un navigateur récent avec JavaScript activé.
- Python 3 pour utiliser le serveur local ci-dessous.
- Git uniquement si vous souhaitez cloner le dépôt.

Aucun paquet ni étape de compilation n’est requis. Depuis le dossier du projet, lancez le serveur statique :

```sh
git clone https://github.com/JoeAlaoui/adkar.git
cd adkar
python -m http.server 8000
```

Ouvrez ensuite [http://localhost:8000](http://localhost:8000). Si le projet est déjà présent sur votre ordinateur, exécutez seulement la dernière commande depuis son dossier.

## Déploiement

Le site est publié avec **GitHub Pages** à partir de la branche `main`, à la racine du dépôt. La publication actuelle est accessible ici :

**[https://joealaoui.github.io/adkar/](https://joealaoui.github.io/adkar/)**

Le projet étant un site statique, aucune commande de build ou configuration supplémentaire n’est nécessaire.

## Organisation des fichiers

```text
.
├── index.html       # Point d’entrée de l’application
├── css/
│   ├── style.css    # Mise en page et styles
│   └── fonts.css    # Déclarations des polices
├── fonts/           # Fichiers de polices locaux
└── js/
    ├── app.js       # Interface, navigation et progression
    └── data.js      # Contenu des adhkâr et formules du tasbih
```
