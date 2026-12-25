# Lab 11 · API produit avec Spring Boot, Express et Laravel

Trois applications exposent les mêmes opérations sur une table MySQL 8. Une création effectuée dans Swagger Spring est donc visible dans Express et Laravel. Le lab reprend le modèle produit des [Labs 3](https://github.com/ilhamayouchi/Lab3Backend), [6](https://github.com/ilhamayouchi/Tp6Backend) et [8](https://github.com/ilhamayouchi/Tp8Backend) en limitant le contrat à `id`, `name` et `price`.

| Service | Swagger UI | Description OpenAPI | Collection Postman | Environnement |
| --- | --- | --- | --- | --- |
| Spring Boot · Java 21 | [8081 / swagger-ui.html](http://127.0.0.1:8081/swagger-ui.html) | [Springdoc YAML](product-api-spring/docs/spring-openapi.yaml) | [Spring](postman/Product_API_Spring.postman_collection.json) | [dev Spring](postman/dev-Spring.postman_environment.json) |
| Express · Node 20 | [8082 / api-docs](http://127.0.0.1:8082/api-docs/) | [Express YAML](product-api-express/docs/express-openapi.yaml) | [Express](postman/Product_API_Express.postman_collection.json) | [dev Express](postman/dev-Express.postman_environment.json) |
| Laravel 12 · PHP 8.2 | [8083 / docs](http://127.0.0.1:8083/docs) | [L5-Swagger JSON](product-api-laravel/public/docs/swagger.json) | [Laravel](postman/Product_API_Laravel.postman_collection.json) | [dev Laravel](postman/dev-Laravel.postman_environment.json) |

## Démarrer avec Docker Compose

Installer Docker avec Compose v2 ou supérieur et Node.js 18+ avec npm. Démarrer le moteur Docker. Libérer les ports 8081, 8082 et 8083 si une autre instance du lab est active. Depuis la racine du dépôt, lancer les commandes suivantes.

```bash
npm ci
npm run setup
docker compose config -q
docker compose up -d --build --wait
docker compose ps
npm run test:api
```

Le script de préparation génère les mots de passe MySQL et la clé Laravel dans un fichier `.env` local ignoré par Git. Conserver ce fichier tant que le volume MySQL existe. Lors de la première création du volume, MySQL exécute [db/init.sql](db/init.sql). Le port MySQL reste interne au réseau Compose.

## Tester le catalogue dans Swagger UI

1. Ouvrir l’une des trois interfaces ci-dessus. Déplier **POST /api/products**, cliquer sur **Try it out**, saisir le JSON suivant et cliquer sur **Execute**.

```json
{
  "name": "Clavier mécanique",
  "price": 79.99
}
```

2. Vérifier le code **201** et relever le champ `id`. Dans une autre interface, exécuter **GET /api/products/{id}** avec cet identifiant. La réponse doit contenir le même nom et le même prix.
3. Lancer **GET /api/products** pour consulter le tableau. Essayer ensuite un prix de `-1` puis l’identifiant `0` pour observer les deux réponses d’erreur.

| Opération | Résultat attendu |
| --- | --- |
| POST /api/products | 201 avec un identifiant numérique, ou 400 si le nom ou le prix est invalide |
| GET /api/products | 200 et un tableau, éventuellement vide avant la première insertion |
| GET /api/products/{id} | 200 si le produit existe, 404 pour un identifiant absent |

Ces routes sont publiques pour les exercices locaux. Le lab couvre la documentation, les tests et le déploiement. L’authentification JWT est traitée dans le [Lab 4](https://github.com/ilhamayouchi/Lab4Backend).

## Postman et Newman

Importer une collection et son environnement **dev** depuis le tableau. Sélectionner l’environnement correspondant dans Postman, puis exécuter le dossier **Produits** dans l’ordre. Chaque collection crée un produit et mémorise son identifiant pour les lectures suivantes. Une nouvelle exécution ajoute trois lignes au catalogue partagé.

```bash
node scripts/collections.js
npm run test:api
```

Le premier script régénère les collections à partir des trois descriptions OpenAPI en ligne et vérifie les codes documentés. Le second appelle Newman, affiche le détail dans le terminal et produit `reports/report.html` et `reports/results.json`. Il renvoie un code non nul si une assertion échoue.

### Résultats sur le PC avec MySQL 8.0.40

| Service | Tests du framework | Requêtes Newman | Assertions réussies | Temps moyen local |
| --- | --- | ---: | ---: | ---: |
| Spring Boot | 3 tests JUnit et MockMvc | 5 | 10/10 | 61 ms |
| Express | 4 tests Mocha et Supertest | 5 | 10/10 | 13 ms |
| Laravel | 3 tests PHPUnit | 5 | 10/10 | 232 ms |

Les trois services ont relu les produits 1, 2 et 3. Les mesures proviennent d’un seul passage local avec Java 21, Node 24 et PHP 8.4. Elles comprennent le premier appel de chaque service. Cinq requêtes par service ne suffisent pas à établir un classement de performances.

[Rapport HTML à télécharger](docs/report.html) · [Données de mesure](docs/results.json)

![Rapport local Newman avec les quinze réponses HTTP et leurs durées](screenshots/newman.png)

## Interfaces Swagger sur le PC

### Spring Boot

Springdoc 2.5.0 génère [le contrat JSON](http://127.0.0.1:8081/v3/api-docs) à partir du contrôleur et du DTO `ProductInput`. La validation JPA s’appuie sur la table initialisée par MySQL.

![Swagger Spring Boot avec les trois routes et les deux schémas](screenshots/spring.png)

### Express

Le module [swagger.js](product-api-express/swagger.js) charge le YAML avec js-yaml, le traite avec swagger-jsdoc et fournit [le contrat JSON](http://127.0.0.1:8082/openapi.json) à côté de Swagger UI.

![Swagger Express avec les opérations du catalogue](screenshots/express.png)

### Laravel

Les attributs PHP OpenAPI du [contrôleur](product-api-laravel/app/Http/Controllers/Api/ProductController.php) alimentent L5-Swagger. Le fichier JSON est régénéré avec `php artisan l5-swagger:generate` dans le dossier Laravel et servi par [la route OpenAPI](http://127.0.0.1:8083/openapi).

![Swagger Laravel généré par L5-Swagger](screenshots/laravel.png)

## Relancer les tests des frameworks

Les commandes suivantes s’exécutent depuis la racine avec un JDK 21, Node.js et PHP 8.2+ avec Composer, mbstring et PDO SQLite. Sous Windows, remplacer `./mvnw` par `.\mvnw.cmd`. Les tests Spring utilisent H2, Express utilise un dépôt en mémoire et Laravel utilise SQLite en mémoire.

```bash
cd product-api-spring
./mvnw test
cd ../product-api-express
npm ci
npm test
cd ../product-api-laravel
composer install
php artisan l5-swagger:generate
php vendor/bin/phpunit
cd ..
```

## Déploiement et diagnostics

Le [fichier Compose](docker-compose.yml) démarre cinq services. Les API attendent que MySQL réponde à une lecture de la table. Nginx transmet les requêtes Laravel à PHP-FPM sur le port interne 9000. Les images Spring et Express séparent construction et exécution.

```bash
docker compose ps
docker compose logs --tail=50 spring-api express-api php-fpm laravel-api
docker compose exec mysql mysql -ulab -p products -e "SELECT id,name,price FROM products;"
docker compose images
docker stats --no-stream
docker compose down
```

La commande MySQL demande la valeur de `DB_PASSWORD` du fichier local. L’arrêt conserve le volume. Le [workflow GitHub Actions](.github/workflows/verify.yml) vérifie les frameworks, construit les images et archive les résultats Newman et les mesures Docker dans `newman-et-docker`.

### Mesures Docker sur GitHub Actions

Le [déploiement Linux du 25 décembre](https://github.com/ilhamayouchi/tp11backend/actions/runs/51761539206) a démarré les cinq services et validé les 30 assertions Newman. Les captures des interfaces Swagger et du rapport Newman local proviennent du PC. Le relevé ci-dessous est issu des fichiers de mesure du runner GitHub.

![État de santé, taille des images, CPU et mémoire des cinq services](screenshots/docker.png)

La [première construction](https://github.com/ilhamayouchi/tp11backend/actions/runs/51761145025) utilisait un JRE complet. Avec `jlink`, l’image Spring passe de **126 à 93,1 Mo**, soit une baisse de 26 %. MySQL occupe le plus de mémoire lors du relevé (371,8 Mio). Pour Laravel, il faut compter les deux processus, soit environ 42 Mio pour Nginx et PHP-FPM réunis. Les pourcentages CPU sont instantanés et varient avec l’activité des contrôles de santé.

[État des conteneurs](docs/ci51761539206/containers.txt) · [Taille des images](docs/ci51761539206/images.txt) · [Mesures brutes](docs/ci51761539206/metrics.txt) · [Newman sous Docker](docs/ci51761539206/results.json)

Pour reproduire le tableau à partir des mesures archivées, exécuter `node scripts/docker-report.js docs/ci51761539206` puis ouvrir `docs/docker.html`.
