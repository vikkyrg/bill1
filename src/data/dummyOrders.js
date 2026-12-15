const hoursAgo = (hours) => new Date(Date.now() - hours * 3600000).toISOString()

export const initialOrders = [
  { id: 'SG-1048', customer: 'Aarav Sharma', table: 'Table 04', items: [{ name: 'Chicken Biryani', quantity: 2, price: 220 }, { name: 'Fresh Lime Soda', quantity: 2, price: 60 }], subtotal: 560, total: 588, payment: 'UPI', status: 'Completed', createdAt: hoursAgo(1), gst: 28, discount: 0 },
  { id: 'SG-1047', customer: 'Diya Patel', table: 'Table 09', items: [{ name: 'Paneer Butter Masala', quantity: 1, price: 190 }, { name: 'Butter Naan', quantity: 3, price: 40 }], subtotal: 310, total: 325.5, payment: 'Card', status: 'Preparing', createdAt: hoursAgo(2), gst: 15.5, discount: 0 },
  { id: 'SG-1046', customer: 'Walk-in Guest', table: 'Takeaway', items: [{ name: 'Masala Dosa', quantity: 2, price: 90 }, { name: 'Filter Coffee', quantity: 2, price: 45 }], subtotal: 270, total: 283.5, payment: 'Cash', status: 'Ready', createdAt: hoursAgo(3), gst: 13.5, discount: 0 },
  { id: 'SG-1045', customer: 'Ishaan Mehta', table: 'Table 02', items: [{ name: 'Chicken 65', quantity: 1, price: 180 }, { name: 'Veg Biryani', quantity: 1, price: 160 }], subtotal: 340, total: 357, payment: 'UPI', status: 'Pending', createdAt: hoursAgo(4), gst: 17, discount: 0 },
  { id: 'SG-1044', customer: 'Meera Iyer', table: 'Table 12', items: [{ name: 'Gobi Manchurian', quantity: 2, price: 140 }, { name: 'Gulab Jamun', quantity: 2, price: 70 }], subtotal: 420, total: 441, payment: 'Card', status: 'Completed', createdAt: hoursAgo(7), gst: 21, discount: 0 },
]
