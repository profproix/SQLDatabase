import RestaurantsContainer from "./components/RestaurantsContainer";
import AddRestaurant from "./components/AddRestaurant.jsx";
import { useState, useEffect } from "react";
import "./App.css";

// App is the root of our application and where we load in our components.
function App() {
  const [restaurantState, setRestaurants] = useState([]);

  useEffect(() => {
    fetchRestaurants();
  }, []);

  const fetchRestaurants = async () => {
    try {
      const response = await fetch("http://localhost:3000/restaurants");
      const data = await response.json();
      setRestaurants(data);
    } catch (error) {
      console.error("Error fetching restaurants:", error);
    }
  };

  const updateRestaurants = async (restaurant) => {
    try {
      const response = await fetch("http://localhost:3000/restaurants", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(restaurant),
      });

      const savedRestaurant = await response.json();
      setRestaurants([...restaurantState, savedRestaurant]);
    } catch (error) {
      console.error("Error adding restaurant:", error);
    }
  };

  return (
    <div className="App">
      <AddRestaurant updateRestaurants={updateRestaurants} />
      <RestaurantsContainer restaurants={restaurantState} />
    </div>
  );
}

export default App;
