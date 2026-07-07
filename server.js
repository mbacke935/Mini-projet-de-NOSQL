const express = require('express');
const { MongoClient } = require('mongodb');
const app = express();
const port = 3000;

// Utiliser la même chaîne de connexion que dans votre crawler.js
const mongoUrl = 'mongodb+srv://mohamedmbacke988_db_user:admin123@cluster0.n8m9ktm.mongodb.net/'; // Remplacez par votre URI Atlas si vous l'avez modifiée
const dbName = 'ecommerce_crawler';
const collectionName = 'products';

app.get('/', async(req, res) => {
    const client = new MongoClient(mongoUrl);
    try {
        await client.connect();
        const db = client.db(dbName);
        const products = await db.collection(collectionName).find({}).toArray();

        // Génération d'une page HTML simple et moderne
        let htmlContent = `
        <!DOCTYPE html>
        <html lang="fr">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Catalogue NoSQL - Produits Scrapés</title>
            <style>
                body { font-family: 'Segoe UI', Arial, sans-serif; background-color: #f4f6f9; margin: 0; padding: 20px; color: #333; }
                h1 { text-align: center; color: #2c3e50; }
                .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 20px; max-width: 1200px; margin: 30px auto; }
                .card { background: white; border-radius: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); padding: 15px; text-align: center; display: flex; flex-direction: column; justify-content: space-between; }
                .card img { max-width: 100%; height: 180px; object-fit: contain; border-radius: 4px; }
                .card h3 { font-size: 15px; margin: 10px 0; height: 40px; overflow: hidden; color: #34495e; }
                .price { font-size: 18px; font-weight: bold; color: #27ae60; margin: 10px 0; }
                .btn { display: inline-block; background: #3498db; color: white; padding: 8px 15px; text-decoration: none; border-radius: 4px; font-size: 14px; }
                .btn:hover { background: #2980b9; }
            </style>
        </head>
        <body>
            <h1>📦 Produits extraits de la Base NoSQL (${products.length})</h1>
            <div class="grid">
        `;

        products.forEach(product => {
            htmlContent += `
                <div class="card">
                    <img src="${product.image}" alt="${product.title}">
                    <h3>${product.title}</h3>
                    <p class="price">£${product.price}</p>
                    <a href="${product.link}" target="_blank" class="btn">Voir la source</a>
                </div>
            `;
        });

        htmlContent += `
            </div>
        </body>
        </html>
        `;

        res.send(htmlContent);
    } catch (error) {
        res.status(500).send("Erreur lors de la récupération des données : " + error.message);
    } finally {
        await client.close();
    }
});

app.listen(port, () => {
    console.log(`Serveur de visualisation démarré sur http://localhost:${port}`);
});