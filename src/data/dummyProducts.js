const foodPhoto = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=640&q=80`

export const initialProducts = [
  { id: 'p1', name: 'Chicken Biryani', category: 'Biryani', price: 220, type: 'Non-Veg', available: true, description: 'Fragrant basmati rice, slow cooked with tender chicken and house spices.', image: foodPhoto('photo-1563379091339-03246963d96c') },
  { id: 'p2', name: 'Veg Biryani', category: 'Biryani', price: 160, type: 'Veg', available: true, description: 'Aromatic dum biryani with garden vegetables and saffron.', image: foodPhoto('photo-1589302168068-964664d93dc0') },
  { id: 'p3', name: 'Paneer Butter Masala', category: 'North Indian', price: 190, type: 'Veg', available: true, description: 'Soft paneer in a rich tomato, butter and cashew gravy.', image: foodPhoto('photo-1631452180519-c014fe946bc7') },
  { id: 'p4', name: 'Masala Dosa', category: 'South Indian', price: 90, type: 'Veg', available: true, description: 'Crisp rice crepe filled with spiced potato, served with chutneys.', image: foodPhoto('photo-1589301760014-d929f3979dbc') },
  { id: 'p5', name: 'Chicken 65', category: 'Starters', price: 180, type: 'Non-Veg', available: true, description: 'Crispy, fiery chicken bites tossed with curry leaves.', image: foodPhoto('photo-1606755962773-d324e0a13086') },
  { id: 'p6', name: 'Butter Naan', category: 'North Indian', price: 40, type: 'Veg', available: true, description: 'Tandoor baked flatbread finished with a touch of butter.', image: foodPhoto('photo-1601050690597-df0568f70950') },
  { id: 'p7', name: 'Gobi Manchurian', category: 'Chinese', price: 140, type: 'Veg', available: true, description: 'Crispy cauliflower tossed in our signature Indo-Chinese sauce.', image: foodPhoto('photo-1603894584373-5ac82b2ae398') },
  { id: 'p8', name: 'Fresh Lime Soda', category: 'Beverages', price: 60, type: 'Veg', available: true, description: 'Fresh lime, sparkling soda and a hint of mint.', image: foodPhoto('photo-1513558161293-cdaf765edfd7') },
  { id: 'p9', name: 'Gulab Jamun', category: 'Desserts', price: 70, type: 'Veg', available: true, description: 'Warm milk dumplings soaked in cardamom sugar syrup.', image: foodPhoto('photo-1666190092159-1a2e8c1f51b4') },
  { id: 'p10', name: 'Garden Salad', category: 'Starters', price: 110, type: 'Veg', available: true, description: 'A refreshing seasonal salad with house lemon dressing.', image: foodPhoto('photo-1512621776951-a57141f2eefd') },
  { id: 'p11', name: 'Chicken Tikka', category: 'Starters', price: 210, type: 'Non-Veg', available: false, description: 'Yogurt-marinated chicken, charred in the tandoor.', image: foodPhoto('photo-1599487488170-d11ec9c172f0') },
  { id: 'p12', name: 'Filter Coffee', category: 'Beverages', price: 45, type: 'Veg', available: true, description: 'South Indian filter coffee, rich and freshly brewed.', image: foodPhoto('photo-1461023058943-07fcbe16d735') },
]

export const initialCategories = ['Starters', 'Main Course', 'Biryani', 'Chinese', 'South Indian', 'North Indian', 'Desserts', 'Beverages'].map((name, i) => ({
  id: `c${i + 1}`,
  name,
  status: 'Active',
  image: initialProducts[i % initialProducts.length].image,
}))
