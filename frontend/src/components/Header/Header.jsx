import React from "react";
import "./Header.css";
const Header = () => {
  return (
    <div className="header">
      <div className="header-contents">
        <h2>Order your favourite food here</h2>
        <p>
          Explore a wide range of delicious dishes made with fresh ingredients.
          From classic favorites to new culinary adventures, we have something
          for every craving.
        </p>
        <button>View Menu</button>
      </div>
    </div>
  );
};

export default Header;
