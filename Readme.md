# Express API with Sequelize

## Learning Goals

- [ ] **Understand where an ORM fits in the request response cycle**
- [ ] **Understand MVC**
- [ ] **Configure Sequelize in an Express project**
- [ ] **Define a Sequelize model**
- [ ] **Replace in-memory data with database queries**
- [ ] **Create a GET Route that returns data from the database**
- [ ] **Create a GET one route with dynamic parameters using Sequelize**

## Client-Server and the Database

In a client-server architecture, a client application (like your React frontend) sends an HTTP request to a backend server (Express). The server processes that request and sends back a response.

Previously, we stored data in an in-memory array (for example, `restaurants` in `data.js`). That worked for practice, but the data disappeared every time the server restarted.

Now we are adding a **real database** with **Sequelize**

- Data will be stored in a table.
- Express routes will use **Sequelize methods** instead of array methods.

## What Is an ORM

Once upon a time we had to use pure SQL commands to access and manipulate a database. But now we can use powerful tools that write queries for us and we don't need to learn another language.

An **ORM (Object Relational Mapper)** is a tool that lets you work with a database using objects and methods instead of SQL strings.

With an ORM we define models. In JavaScript’s functional programming style, a model is a constructor-like function that behaves a lot like a class in object-oriented programming. For us it creates a special object that has helpful methods attached to it from Sequelize.

**Sequelize**

- Define a **model** (for example, `Restaurant`) in JavaScript.
- Sequelize maps that model to a table in the database.
- You call methods like `.findAll()`, `.findByPk()`, and `.create()` instead of writing SQL by hand.

## Seperation of conserns

### MVC

With the addition of an ORM we are now working with a structure called **MVC** which stands for **Model View Controller**.

- **Model**  
  This represents our ORM layer and the tables in our database. Our Sequelize models live here.

- **View**  
  This is our client-side code. In this case, our React app is the “view” that the user interacts with.

- **Controller**  
  This is the middle layer, where our routes and server logic live. These files receive requests from the client, talk to the models, and send back responses.

By separating our code into these three parts and keeping files modular, everything is easier to read, easier to debug, and easier to scale as our project gets bigger.

Think about it like ordering food at a restaurant.

What you see at your table is the **View**. This is like our React app, the part the user interacts with.

When you place your order, you talk to the **wait staff**. The wait staff is the **Controller**. They take your request, communicate with the kitchen, and bring the result back to you. In our app, the controller handles the communication between the client and the backend.

The **kitchen** is the **Model**. This is where the real work happens. The kitchen prepares, updates, and manages the food, just like our Sequelize models create, read, update, and delete data in the database.

Just like how the chef never comes out to your table to hand-deliver the food, the model never talks directly to the user. Everything goes through the controller. The controller gets the data from the model and sends it back to the view.

## Installing Sequlize

Sequalize is another one of our npm packages so we will install it with `npm install sequelize sqlite3`

## Connecting to the DB

To set up Sequelize we create a new Sequelize object and give it a few simple settings:

- **dialect**: the type of database we are using
- **storage**: the file where our SQLite data will be saved
- **logging**: whether or not to show SQL in the console

```
const sequelize = new Sequelize({
  dialect: "sqlite",
  storage: "database.sqlite",
  logging: true
});
```

This is typically stored in it's own file called db.js. Once we get everything set up a new file will be generated called database.db.

## Defining our Model

As mentioned above, our **Model** is what interacts with the database.  
It creates a special Model object that gives us a bunch of helpful methods to talk to our database, such as `.findAll()`, `.findByPk()`, and `.create()`.

All of our models will be kept in a new folder called **models**, and each model will live in its own file.  
If we had multiple models, we would simply create multiple files inside this folder.

To build a model, we first need to bring in two things:

- `DataTypes` from Sequelize
- our Sequelize connection, which is what connects us to our database

To create a model, we call `sequelize.define()` and pass it two parameters:

1. **The name of the model** (this will become the table name)
2. **An object literal** that contains key value pairs
   - the **key** is the column name
   - the **value** is that column’s data type

This structure tells Sequelize what our table should look like and what kind of data it should store.

```
import { DataTypes } from "sequelize";
import { sequelize } from "../db.js";

export const Cat = sequelize.define("Cat", {
  name: DataTypes.STRING,
  age: DataTypes.INTEGER,
  breed: DataTypes.STRING,
  color: DataTypes.STRING,
  favoriteToy: DataTypes.STRING
});
```

## Using sequelize with our routes aka the controller

We will be moving our routes into their own space in a folder called **controller**.

Inside this folder, we will isolate our routes in specific files.  
If we have multiple resources (for example, restaurants, users, bookings), we keep each set of routes in its own file, but all inside the **controller** folder.

Each controller file will need access to:

- our **model** (for example, `Restaurant`, `User`, `Booking`)
- the **Express** library to create a router

In this example we have a GET route.  
Before, we just used an array directly in our route, but now we need to ask our **model** to query the database for us.

Instead of reading from an array, we can call: Mode.findAll()

```
// routes/genericRoutes.js
import express from "express";
import Model from "../models/Model.js";

const router = express.Router();


router.get("/", async (req, res) => {
  const items = await Model.findAll();
  res.json(items);
});


export default router;


```

## Updating the index.js

Now that we have moved a lot of our code out of `index.js`, we need to clean it up and make sure our server is still connecting all the moving pieces together.

First, we need to:

1. Import **Sequelize** and our routes from the **controller** folder.
2. Tell our server to use those routes with `app.use("/route-here", routeFileHere)`.
3. Wrap our startup logic in an async function called `start`.

Inside the `start` function we will:

- Call `sequelize.authenticate()` inside a `try` block to make sure we can connect to the database.
  - If the connection fails, the `catch` block will handle the error.
- Call `sequelize.sync()` to make sure our models and database tables are synced.
- Start our server and connect everything once the database is ready.

This pattern keeps `index.js` cleaner and makes it easier to see how the server, routes, and database all fit together.

```
// inex.js
//other imports here
//New imports!
import sequelize from "./db.js";
import restaurantRoutes from "./controller/restaurantRoutes.js";

//same code we had before here

// This is new!
// This is how we tell our server what routes are being used
app.use("/restaurants", restaurantRoutes);

//Nesting everything inside a start funciton, to handle for the async nature
const start = async () => {
  try {
    await sequelize.authenticate();
    console.log("Database connected");

    await sequelize.sync();
    console.log("Models synced");

    app.listen(port, () => {
      console.log(`Server running on http://localhost:${port}`);
    });
  } catch (error) {
    console.error("Failed to connect to the database:", error);
  }
};

start();
```

---

## Lab Deliverables

### 1. Configure Sequelize

1. Install Sequelize and a database driver (we will use SQLite here):

   ```bash
   npm install sequelize sqlite3
   ```

2. Create a file called `db.js` in the root of your backend folder.

3. In `db.js`, configure a Sequelize instance that uses SQLite and export it so you can use it in other files.

<details>
  <summary>Click Here to view solution</summary>

```
// db.js
import { Sequelize } from "sequelize";

const sequelize = new Sequelize({
  dialect: "sqlite",
  storage: "database.sqlite",
  logging: true,
});

export default sequelize;
```

</details>

4. In your main server file (for example, `server.js` or `index.js`), import `sequelize` and your routes from the **controller** folder, then make sure the database is connected before starting the server.

<details>
  <summary>Click Here to view solution</summary>

```js
// server.js
import express from "express";
import cors from "cors";
import { sequelize } from "./db.js";
import restaurantRoutes from "./controller/restaurantRoutes.js";

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

// Tell the server to use the routes from the controller file
app.use("/restaurants", restaurantRoutes);

const start = async () => {
  try {
    await sequelize.authenticate();
    console.log("Database connected");

    await sequelize.sync();
    console.log("Models synced");

    app.listen(port, () => {
      console.log(`Server running on http://localhost:${port}`);
    });
  } catch (error) {
    console.error("Database failed to connect:", error);
  }
};

start();
```

</details>

---

### 2. Create the `Restaurant` Model

1. Create a folder called `models` in your backend.
2. Inside `models`, create a file called `Restaurant.js`.
3. Define a `Restaurant` model with fields like:

   - `id` (primary key, auto incremented)
   - `name`
   - `address`
   - `phone`
   - `cuisine`
   - `rating`
   - `hours`

<details>
  <summary>Click Here to view solution</summary>

```js
// models/Restaurant.js
import { DataTypes } from "sequelize";
import sequelize from "../db.js";

const Restaurant = sequelize.define("Restaurant", {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  name: DataTypes.STRING,
  address: DataTypes.STRING,
  phone: DataTypes.STRING,
  cuisine: DataTypes.STRING,
  rating: DataTypes.FLOAT,
  hours: DataTypes.STRING,
});

export default Restaurant;
```

</details>

---

### 3. Create a `controller` folder and move routes into it

1. Create a folder called `controller`.
2. Inside it, create a file called `restaurantRoutes.js`.
3. Import the model, create a router, and add GET and POST routes.
4. Run your client side and test out your routes with the form.

<details>
  <summary>Click Here to view solution</summary>

```js
// controller/restaurantRoutes.js
import express from "express";
import { Restaurant } from "../models/Restaurant.js";

const router = express.Router();

// GET all restaurants
router.get("/", async (req, res) => {
  const restaurants = await Restaurant.findAll();
  res.json(restaurants);
});

// POST create new restaurant
router.post("/", async (req, res) => {
  const newRestaurant = await Restaurant.create(req.body);
  res.status(201).json(newRestaurant);
});

export default router;
```

</details>
````

## Submission Instructions

1. Push your code to GitHub.
2. Submit the link to your GitHub repository URL.

**AI Transparency Note:**  
All content was written by the instructor. AI was used only to clean up grammar, improve clarity, and format the material.
