# Asset Management Project

A web application to manage employees, company assets, stock, issue/return actions, scrap records, and asset history.

## Technologies

- Node.js and Express
- PostgreSQL
- Sequelize
- Pug
- Bootstrap
- DataTables

## Setup

1. Create a PostgreSQL database named `asset_management`.

2. Update `.env` if your PostgreSQL credentials are different. I have used uppercase `P` on password.


DB_HOST=localhost
DB_PORT=5432
DB_NAME=asset_management
DB_USER=postgres
DB_PASSWORD=Postgres



3. Install dependencies.

npm install

4. Add sample data.


npm run seed

5. Start the application.

npm start

6. Open `http://localhost:3000` in the browser.

## Features

- Employee management
- Asset and category management
- Stock view
- Issue, return, and scrap actions
- Asset history
