const restaurant = {
  name: "The Golden Fork",
  address: "42 Flavour Street, Gourmet City",
  phone: "+1 (555) 123-4567",
  hours: "11:00 AM – 10:00 PM",
  categories: ["Starters", "Mains", "Desserts", "Drinks"],
};

const menuItems = [
  // Starters
  { id: 1, name: "Garlic Bread",        category: "Starters",  price: 3.99,  description: "Toasted sourdough with herb butter and roasted garlic.",       image: "🥖" },
  { id: 2, name: "Chicken Wings",       category: "Starters",  price: 7.99,  description: "Crispy wings tossed in smoky BBQ or buffalo sauce.",            image: "🍗" },
  { id: 3, name: "Tomato Soup",         category: "Starters",  price: 4.99,  description: "Classic creamy tomato soup with a swirl of basil oil.",          image: "🍲" },
  { id: 4, name: "Caesar Salad",        category: "Starters",  price: 6.49,  description: "Romaine, croutons, parmesan, and house Caesar dressing.",        image: "🥗" },

  // Mains
  { id: 5, name: "Margherita Pizza",    category: "Mains",     price: 12.99, description: "Stone-baked with San Marzano tomato, mozzarella, and basil.",   image: "🍕" },
  { id: 6, name: "Beef Burger",         category: "Mains",     price: 11.49, description: "180 g beef patty, cheddar, lettuce, tomato, pickles, brioche.", image: "🍔" },
  { id: 7, name: "Grilled Salmon",      category: "Mains",     price: 15.99, description: "Atlantic salmon fillet with lemon butter and seasonal veg.",    image: "🐟" },
  { id: 8, name: "Pasta Carbonara",     category: "Mains",     price: 10.99, description: "Spaghetti, pancetta, egg yolk, parmesan, cracked black pepper.", image: "🍝" },
  { id: 9, name: "Chicken Tikka Masala",category: "Mains",     price: 13.49, description: "Tender chicken in spiced tomato-cream sauce with naan.",        image: "🍛" },
  { id: 10,name: "Veggie Stir-Fry",     category: "Mains",     price: 9.99,  description: "Seasonal vegetables in a ginger-garlic soy glaze with rice.",  image: "🥘" },

  // Desserts
  { id: 11,name: "Chocolate Lava Cake", category: "Desserts",  price: 5.99,  description: "Warm dark chocolate cake with a molten centre, vanilla ice cream.", image: "🍫" },
  { id: 12,name: "Cheesecake",          category: "Desserts",  price: 5.49,  description: "New York-style on a graham-cracker base with berry compote.",    image: "🍰" },
  { id: 13,name: "Ice Cream (3 scoops)",category: "Desserts",  price: 4.49,  description: "Choose from vanilla, chocolate, or strawberry.",                 image: "🍨" },

  // Drinks
  { id: 14,name: "Fresh Lemonade",      category: "Drinks",    price: 2.99,  description: "Hand-squeezed lemonade with mint and a pinch of sea salt.",      image: "🍋" },
  { id: 15,name: "Mango Lassi",         category: "Drinks",    price: 3.49,  description: "Chilled blended mango with yogurt and cardamom.",                image: "🥭" },
  { id: 16,name: "Sparkling Water",     category: "Drinks",    price: 1.99,  description: "500 ml chilled sparkling mineral water.",                        image: "💧" },
];

module.exports = { restaurant, menuItems };
