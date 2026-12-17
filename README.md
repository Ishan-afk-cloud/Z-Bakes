# Z BAKES — Full Starter App

This is a mobile-first bakery management web app that can be installed on Android as a Progressive Web App (PWA).

## Included
- Burgundy and off-white theme with the supplied Z BAKES logo.
- Product dashboard: Biscuits, Normal Bun, Cream Bun, Bread, Cakes, plus custom products.
- Separate workspace for each product.
- Product weight calculator (batch weight ÷ item count).
- Recipe ingredient list saved per product, with batch scaling.
- Ingredient quantities in g, kg, ml and L.
- Unit converter for g ↔ kg and ml ↔ L. It deliberately does not convert mass to volume without ingredient density.
- Production estimate with optional process-loss percentage and saved production records.
- Ingredient cost calculator with ₹/kg or ₹/L rates, extra batch costs and optional target profit margin.
- Local browser storage and PWA offline caching.

## Publish using GitHub Pages from Android
1. Download and extract this ZIP on your phone.
2. Open your GitHub repository in Chrome.
3. Tap **Add file → Upload files**.
4. Upload the contents of the extracted `Z_BAKES_Full_App` folder. Upload `index.html`, `styles.css`, `app.js`, `manifest.json`, `service-worker.js`, and the `assets` folder. Do not upload the ZIP itself.
5. Commit the files to the `main` branch.
6. In the repository open **Settings → Pages**.
7. Under Build and deployment choose **Deploy from a branch**.
8. Choose branch **main** and folder **/(root)**, then Save.
9. Wait for GitHub Pages to publish. The address will look like `https://YOUR-USERNAME.github.io/YOUR-REPOSITORY/`.
10. Open the address in Chrome on Android. From Chrome's menu choose **Install app** or **Add to Home screen**, if offered.

## Important limitations in this starter
- This version stores data in the browser on the current device only. It does not have cloud sync, user accounts, staff permissions or a shared database.
- Clearing browser/site data can remove saved products, recipes and records. Export/backup is not yet included.
- Costing assumes price per kg for g/kg ingredients and price per litre for ml/L ingredients. For ingredients bought in other pack sizes, calculate the equivalent rate first.
- Mass and volume cannot be accurately converted without the density of the specific ingredient.
- Cost estimate includes entered ingredient and extra batch costs only. Confirm overheads, taxes, packaging, labour and wastage before using it for real selling prices.
- Production estimates are planning aids; actual bakery yield varies with dough handling, proofing, baking loss and rejects.
- Test calculations against your actual recipes before using them for commercial production.

## Editing
All source is plain HTML, CSS and JavaScript. No build tools or paid software are required.
