const products = [
  {
    id: 1,
    name: "Espresso",
    price: 150,
    description: "Strong and rich shot of coffee.",
    image: "images/brew3.jpg"
  },
  {
    id: 2,
    name: "Latte",
    price: 200,
    description: "Creamy blend of espresso and steamed milk.",
    image: "images/latte.jpg"
  },
  {
    id: 3,
    name: "Cappuccino",
    price: 180,
    description: "Smooth espresso topped with milk foam.",
    image: "images/cappuccino.jpg"
  },
  {
    id: 4,
    name: "Mocha",
    price: 220,
    description: "Chocolate-flavored espresso drink.",
    image: "images/mocha.jpg"
  },
  {
    id: 5,
    name: "Cold Brew",
    price: 240,
    description: "Chilled slow-brewed coffee with smooth flavor.",
    image: "images/coldbrew.jpg"
  },
  {
    id: 6,
    name: "Americano",
    price: 170,
    description: "Espresso diluted with hot water for a bold taste.",
    image: "images/americano-9.webp"
  }
];

function getProducts(req, res) {
  return res.json(products);
}

module.exports = { getProducts };
