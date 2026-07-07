const { chromium } = require('playwright');
const { MongoClient } = require('mongodb');

// Configuration MongoDB
const mongoUrl = 'mongodb+srv://mohamedmbacke988_db_user:admin123@cluster0.n8m9ktm.mongodb.net/';
const dbName = 'ecommerce_crawler';
const collectionName = 'products';

async function runCrawler() {
    // 1. Connexion à MongoDB
    const client = new MongoClient(mongoUrl);
    await client.connect();
    console.log('Connecté à la base de données MongoDB.');
    const db = client.db(dbName);
    const collection = db.collection(collectionName);

    // 2. Lancement du navigateur Playwright
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();

    const urlToScrape = 'http://books.toscrape.com/';
    console.log(`Exploration de la page : ${urlToScrape}`);
    await page.goto(urlToScrape);

    // 3. Extraction des données des produits
    const products = await page.$$eval('article.product_pod', (elements) => {
        return elements.map(el => {
            const title = el.querySelector('h3 a').getAttribute('title');
            const priceText = el.querySelector('.price_color').innerText;
            const price = parseFloat(priceText.replace('£', ''));
            const relativeImage = el.querySelector('.image_container img').getAttribute('src');
            const image = 'http://books.toscrape.com/' + relativeImage.replace('../', '');
            const relativeLink = el.querySelector('h3 a').getAttribute('href');
            const link = 'http://books.toscrape.com/' + relativeLink;

            return {
                title,
                price,
                description: 'Livre disponible sur Books To Scrape', // Description par défaut sur la liste
                image,
                category: 'Books',
                link,
                scrapedAt: new Date()
            };
        });
    });

    console.log(`${products.length} produits trouvés. Insertion en base NoSQL...`);

    // 4. Stockage dans MongoDB
    if (products.length > 0) {
        // Optionnel : vider la collection avant pour éviter les doublons lors des tests
        await collection.deleteMany({});
        await collection.insertMany(products);
        console.log('Données enregistrées avec succès dans MongoDB !');
    }

    // 5. Fermeture des connexions
    await browser.close();
    await client.close();
    console.log('Processus terminé.');
}

runCrawler().catch(console.error);