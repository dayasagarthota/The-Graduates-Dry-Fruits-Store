// Spring Boot REST API integration service skeletons for "The Graduates Dry Fruits Store"
// Ready for Axios swap. Handles products, categories, orders, customers, reviews, and coupons.

import { toast } from "sonner";

// BASE URL for Spring Boot backend
const SPRING_BOOT_API_BASE = "http://localhost:8080/api/admin";

export interface AdminProduct {
  id?: string;
  name: string;
  sku: string;
  category: string;
  brand: string;
  description: string;
  ingredients: string;
  nutritionFacts: string;
  weight: string; // e.g. "250g", "500g", "1kg"
  price: number;
  discountPrice: number;
  quantity: number;
  stock: number;
  rating: number;
  status: "Active" | "Inactive";
  featuredProduct: boolean;
  bestSeller: boolean;
  images: string[]; // Multiple images support
}

export interface AdminCategory {
  id?: string;
  name: string;
  image: string;
  description: string;
  status: "Active" | "Inactive";
}

export interface InventoryItem {
  id: string;
  productName: string;
  sku: string;
  currentStock: number;
  availableStock: number;
  reservedStock: number;
  lowStockAlert: number;
  lastUpdated: string;
}

export interface AdminOrder {
  id: string;
  customerName: string;
  mobile: string;
  address: string;
  products: string; // Comma separated names or items count summary
  quantity: number;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: "Pending" | "Paid" | "Refunded" | "Failed";
  orderStatus: "Pending" | "Confirmed" | "Packed" | "Shipped" | "Out for Delivery" | "Delivered" | "Cancelled" | "Returned";
  orderDate: string;
  paymentProof?: string; // Receipt screenshot Base64
}

export interface AdminCustomer {
  id: string;
  name: string;
  email: string;
  mobile: string;
  address: string;
  registrationDate: string;
  totalOrders: number;
  totalSpending: number;
  status: "Active" | "Blocked";
}

export interface AdminPayment {
  id: string;
  customerName: string;
  orderId: string;
  amount: number;
  paymentMethod: "Razorpay" | "UPI" | "Credit Card" | "Debit Card" | "Net Banking" | "Cash on Delivery";
  paymentDate: string;
  paymentStatus: "Success" | "Failed" | "Refunded" | "Processing";
}

export interface AdminCoupon {
  id?: string;
  code: string;
  discountType: "Percentage" | "Fixed";
  discountValue: number;
  minimumPurchase: number;
  expiryDate: string;
  usageLimit: number;
  usedCount: number;
  status: "Active" | "Inactive";
}

export interface AdminReview {
  id: string;
  productName: string;
  customerName: string;
  rating: number;
  reviewText: string;
  date: string;
  status: "Pending" | "Approved" | "Rejected";
}

// ----------------------------------------------------
// PRODUCT CRUD SERVICES
// ----------------------------------------------------
export const getAdminProducts = async (): Promise<AdminProduct[]> => {
  // Replace with: return (await axios.get(`${SPRING_BOOT_API_BASE}/products`)).data;
  const localData = localStorage.getItem("admin_products");
  if (localData) return JSON.parse(localData);

  // Return standard dummy starting products list
  const initialProducts: AdminProduct[] = [
    {
      id: "PROD-101",
      name: "Premium Almonds (Badam)",
      sku: "DF-ALM-250",
      category: "Almonds",
      brand: "The Graduates",
      description: "Crispy, organic dry almonds sourced from California.",
      ingredients: "California Almonds",
      nutritionFacts: "Energy: 579kcal, Protein: 21g, Fat: 49g, Fiber: 12g",
      weight: "250g",
      price: 220,
      discountPrice: 200,
      quantity: 50,
      stock: 50,
      rating: 4.8,
      status: "Active",
      featuredProduct: true,
      bestSeller: true,
      images: ["https://images.unsplash.com/photo-1508061253366-f7da158b6d46?w=500&auto=format&fit=crop&q=60"],
    },
    {
      id: "PROD-102",
      name: "Premium Cashews (Kaju)",
      sku: "DF-CAS-500",
      category: "Cashews",
      brand: "The Graduates",
      description: "Whole cashews, clean, rich taste.",
      ingredients: "Cashews",
      nutritionFacts: "Energy: 553kcal, Protein: 18g, Fat: 44g",
      weight: "500g",
      price: 450,
      discountPrice: 420,
      quantity: 8, // Low stock trigger
      stock: 8,
      rating: 4.7,
      status: "Active",
      featuredProduct: false,
      bestSeller: true,
      images: ["https://images.unsplash.com/photo-1536592243763-685c2c77f3a0?w=500&auto=format&fit=crop&q=60"],
    },
  ];
  localStorage.setItem("admin_products", JSON.stringify(initialProducts));
  return initialProducts;
};

export const addAdminProduct = async (product: AdminProduct): Promise<AdminProduct> => {
  // Replace with: return (await axios.post(`${SPRING_BOOT_API_BASE}/products`, product)).data;
  const products = await getAdminProducts();
  const newProduct = { ...product, id: `PROD-${Math.floor(100 + Math.random() * 900)}` };
  products.push(newProduct);
  localStorage.setItem("admin_products", JSON.stringify(products));
  toast.success("Product added successfully!");
  return newProduct;
};

export const updateAdminProduct = async (product: AdminProduct): Promise<AdminProduct> => {
  // Replace with: return (await axios.put(`${SPRING_BOOT_API_BASE}/products/${product.id}`, product)).data;
  const products = await getAdminProducts();
  const index = products.findIndex((p) => p.id === product.id);
  if (index !== -1) {
    products[index] = product;
    localStorage.setItem("admin_products", JSON.stringify(products));
    toast.success("Product updated successfully!");
    return product;
  }
  throw new Error("Product not found");
};

export const deleteAdminProduct = async (id: string): Promise<boolean> => {
  // Replace with: await axios.delete(`${SPRING_BOOT_API_BASE}/products/${id}`);
  const products = await getAdminProducts();
  const filtered = products.filter((p) => p.id !== id);
  localStorage.setItem("admin_products", JSON.stringify(filtered));
  toast.success("Product deleted successfully");
  return true;
};

// ----------------------------------------------------
// CATEGORY CRUD SERVICES
// ----------------------------------------------------
export const getAdminCategories = async (): Promise<AdminCategory[]> => {
  const localData = localStorage.getItem("admin_categories");
  if (localData) return JSON.parse(localData);

  const initialCategories: AdminCategory[] = [
    { name: "Almonds", image: "https://images.unsplash.com/photo-1508061253366-f7da158b6d46?w=300", description: "Healthy badam nuts", status: "Active" },
    { name: "Cashews", image: "https://images.unsplash.com/photo-1536592243763-685c2c77f3a0?w=300", description: "Whole rich cashews", status: "Active" },
    { name: "Walnuts", image: "https://images.unsplash.com/photo-1590004953392-5aba2e72269a?w=300", description: "Brain-shaped nuts", status: "Active" },
    { name: "Pistachios", image: "https://images.unsplash.com/photo-1543362906-acfc16c67564?w=300", description: "Salted pistachios", status: "Active" },
    { name: "Seeds", image: "https://images.unsplash.com/photo-1600180758890-6b94e61025a5?w=300", description: "Healthy super seeds", status: "Active" },
  ];
  localStorage.setItem("admin_categories", JSON.stringify(initialCategories));
  return initialCategories;
};

export const addAdminCategory = async (category: AdminCategory): Promise<AdminCategory> => {
  const categories = await getAdminCategories();
  const newCat = { ...category, id: `CAT-${Math.floor(100 + Math.random() * 900)}` };
  categories.push(newCat);
  localStorage.setItem("admin_categories", JSON.stringify(categories));
  toast.success("Category created successfully!");
  return newCat;
};

export const updateAdminCategory = async (category: AdminCategory): Promise<AdminCategory> => {
  const categories = await getAdminCategories();
  const index = categories.findIndex((c) => c.name === category.name);
  if (index !== -1) {
    categories[index] = category;
    localStorage.setItem("admin_categories", JSON.stringify(categories));
    toast.success("Category updated!");
    return category;
  }
  throw new Error("Category not found");
};

export const deleteAdminCategory = async (name: string): Promise<boolean> => {
  const categories = await getAdminCategories();
  const filtered = categories.filter((c) => c.name !== name);
  localStorage.setItem("admin_categories", JSON.stringify(filtered));
  toast.success("Category deleted");
  return true;
};

// ----------------------------------------------------
// INVENTORY SERVICES
// ----------------------------------------------------
export const getAdminInventory = async (): Promise<InventoryItem[]> => {
  const products = await getAdminProducts();
  return products.map((p) => ({
    id: p.id || "",
    productName: p.name,
    sku: p.sku,
    currentStock: p.stock,
    availableStock: Math.max(0, p.stock - 2), // Mock reserved stock
    reservedStock: 2,
    lowStockAlert: 10,
    lastUpdated: new Date().toLocaleDateString(),
  }));
};

export const updateProductStock = async (id: string, amount: number): Promise<boolean> => {
  const products = await getAdminProducts();
  const index = products.findIndex((p) => p.id === id);
  if (index !== -1) {
    products[index].stock = Math.max(0, amount);
    products[index].quantity = Math.max(0, amount);
    localStorage.setItem("admin_products", JSON.stringify(products));
    toast.success("Stock level adjusted!");
    return true;
  }
  return false;
};

// ----------------------------------------------------
// ORDER SERVICES
// ----------------------------------------------------
export const getAdminOrders = async (): Promise<AdminOrder[]> => {
  const localData = localStorage.getItem("admin_orders_list");
  if (localData) return JSON.parse(localData);

  const initialOrders: AdminOrder[] = [
    {
      id: "ORD-948123",
      customerName: "Daya Sagar",
      mobile: "+91 9876543210",
      address: "MIG-52, Gnanapuram, Visakhapatnam, AP - 530004",
      products: "Premium Almonds (250g) x 1, Premium Cashews (500g) x 1",
      quantity: 2,
      totalAmount: 620,
      paymentMethod: "UPI QR Code",
      paymentStatus: "Paid",
      orderStatus: "Processing",
      orderDate: new Date(Date.now() - 3600000).toLocaleString(),
    },
    {
      id: "ORD-204194",
      customerName: "Ganesh Bhaviri",
      mobile: "+91 8500293145",
      address: "Sector 4, MVP Colony, Visakhapatnam, AP - 530017",
      products: "Junnu Fit Bowl (Large) x 2",
      quantity: 2,
      totalAmount: 413,
      paymentMethod: "Cash on Delivery",
      paymentStatus: "Pending",
      orderStatus: "Pending",
      orderDate: new Date(Date.now() - 7200000).toLocaleString(),
    },
  ];
  localStorage.setItem("admin_orders_list", JSON.stringify(initialOrders));
  return initialOrders;
};

export const updateOrderStatus = async (
  id: string,
  status: AdminOrder["orderStatus"]
): Promise<boolean> => {
  const orders = await getAdminOrders();
  const index = orders.findIndex((o) => o.id === id);
  if (index !== -1) {
    orders[index].orderStatus = status;
    if (status === "Delivered") {
      orders[index].paymentStatus = "Paid";
    }
    localStorage.setItem("admin_orders_list", JSON.stringify(orders));
    toast.success(`Order status updated to ${status}`);
    return true;
  }
  return false;
};

// ----------------------------------------------------
// CUSTOMER SERVICES
// ----------------------------------------------------
export const getAdminCustomers = async (): Promise<AdminCustomer[]> => {
  const localData = localStorage.getItem("admin_customers_list");
  if (localData) return JSON.parse(localData);

  const initialCustomers: AdminCustomer[] = [
    {
      id: "CUST-01",
      name: "Daya Sagar",
      email: "dayasagar@example.com",
      mobile: "+91 9876543210",
      address: "Gnanapuram, Visakhapatnam",
      registrationDate: "May 12, 2026",
      totalOrders: 4,
      totalSpending: 2450,
      status: "Active",
    },
    {
      id: "CUST-02",
      name: "Ramesh Kumar",
      email: "ramesh@example.com",
      mobile: "+91 9123456789",
      address: "Madhurawada, Visakhapatnam",
      registrationDate: "June 20, 2026",
      totalOrders: 1,
      totalSpending: 413,
      status: "Active",
    },
  ];
  localStorage.setItem("admin_customers_list", JSON.stringify(initialCustomers));
  return initialCustomers;
};

export const toggleCustomerBlockStatus = async (id: string): Promise<boolean> => {
  const customers = await getAdminCustomers();
  const index = customers.findIndex((c) => c.id === id);
  if (index !== -1) {
    const nextStatus = customers[index].status === "Active" ? "Blocked" : "Active";
    customers[index].status = nextStatus;
    localStorage.setItem("admin_customers_list", JSON.stringify(customers));
    toast.info(`Customer account is now ${nextStatus}`);
    return true;
  }
  return false;
};

// ----------------------------------------------------
// PAYMENT MANAGEMENT
// ----------------------------------------------------
export const getAdminPayments = async (): Promise<AdminPayment[]> => {
  const orders = await getAdminOrders();
  return orders.map((o) => ({
    id: `PAY-${o.id.split("-")[1] || Math.floor(1000 + Math.random() * 9000)}`,
    customerName: o.customerName,
    orderId: o.id,
    amount: o.totalAmount,
    paymentMethod: o.paymentMethod.includes("COD") || o.paymentMethod.includes("Delivery")
      ? "Cash on Delivery"
      : "UPI",
    paymentDate: o.orderDate,
    paymentStatus: o.paymentStatus === "Paid" ? "Success" : "Processing",
  }));
};

export const triggerPaymentRefund = async (payId: string): Promise<boolean> => {
  toast.success(`Refund initiated for Payment ID: ${payId}`);
  return true;
};

// ----------------------------------------------------
// COUPON SERVICES
// ----------------------------------------------------
export const getAdminCoupons = async (): Promise<AdminCoupon[]> => {
  const localData = localStorage.getItem("admin_coupons");
  if (localData) return JSON.parse(localData);

  const initialCoupons: AdminCoupon[] = [
    { code: "GRADUATE10", discountType: "Percentage", discountValue: 10, minimumPurchase: 300, expiryDate: "2026-12-31", usageLimit: 500, usedCount: 120, status: "Active" },
    { code: "FITBOWL50", discountType: "Fixed", discountValue: 50, minimumPurchase: 400, expiryDate: "2026-08-31", usageLimit: 100, usedCount: 45, status: "Active" },
  ];
  localStorage.setItem("admin_coupons", JSON.stringify(initialCoupons));
  return initialCoupons;
};

export const addAdminCoupon = async (coupon: AdminCoupon): Promise<AdminCoupon> => {
  const coupons = await getAdminCoupons();
  coupons.push(coupon);
  localStorage.setItem("admin_coupons", JSON.stringify(coupons));
  toast.success("Coupon code created successfully!");
  return coupon;
};

export const deleteAdminCoupon = async (code: string): Promise<boolean> => {
  const coupons = await getAdminCoupons();
  const filtered = coupons.filter((c) => c.code !== code);
  localStorage.setItem("admin_coupons", JSON.stringify(filtered));
  toast.success("Coupon deactivated");
  return true;
};

// ----------------------------------------------------
// BANNER MANAGEMENT
// ----------------------------------------------------
export interface BannerItem {
  id: string;
  type: "Homepage" | "Festival" | "Offer" | "New Arrival";
  imageUrl: string;
  title: string;
  linkTo: string;
}

export const getAdminBanners = async (): Promise<BannerItem[]> => {
  const localData = localStorage.getItem("admin_banners");
  if (localData) return JSON.parse(localData);

  const initialBanners: BannerItem[] = [
    { id: "B-1", type: "Homepage", imageUrl: "https://images.unsplash.com/photo-1596547609652-9cf5d8d76921?w=1000", title: "Fresh Dry Fruits Collection", linkTo: "#products" },
    { id: "B-2", type: "Offer", imageUrl: "https://images.unsplash.com/photo-1607349913338-fca6f7fc42d0?w=1000", title: "Festival Season 10% Off", linkTo: "#products" },
  ];
  localStorage.setItem("admin_banners", JSON.stringify(initialBanners));
  return initialBanners;
};

export const uploadBannerItem = async (banner: BannerItem): Promise<BannerItem> => {
  const banners = await getAdminBanners();
  banners.push(banner);
  localStorage.setItem("admin_banners", JSON.stringify(banners));
  toast.success("New banner uploaded successfully!");
  return banner;
};

// ----------------------------------------------------
// REVIEWS MANAGEMENT
// ----------------------------------------------------
export const getAdminReviews = async (): Promise<AdminReview[]> => {
  const localData = localStorage.getItem("admin_reviews");
  if (localData) return JSON.parse(localData);

  const initialReviews: AdminReview[] = [
    { id: "R-1", productName: "Premium Almonds (Badam)", customerName: "Saritha V.", rating: 5, reviewText: "Extremely crunchy badams. Value for money!", date: "2026-07-01", status: "Approved" },
    { id: "R-2", productName: "Premium Cashews (Kaju)", customerName: "Arun K.", rating: 4, reviewText: "Cashews are very large and clean. Fast delivery.", date: "2026-07-05", status: "Pending" },
  ];
  localStorage.setItem("admin_reviews", JSON.stringify(initialReviews));
  return initialReviews;
};

export const updateReviewStatus = async (id: string, status: "Approved" | "Rejected"): Promise<boolean> => {
  const reviews = await getAdminReviews();
  const index = reviews.findIndex((r) => r.id === id);
  if (index !== -1) {
    reviews[index].status = status;
    localStorage.setItem("admin_reviews", JSON.stringify(reviews));
    toast.success(`Review ${status.toLowerCase()}!`);
    return true;
  }
  return false;
};
