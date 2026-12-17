export type Category = "Rice Straw" | "Rice Husk" | "Corn Cobs" | "Coconut Husk";

export type Review = {
  id: string;
  name: string;
  rating: number;
  comment: string;
  date: string;
  helpfulBy?: string[];
};

export type Product = {
  id: string;
  ownerId?: string;
  name: string;
  category: Category;
  supplier: string;
  location: string;
  price: number;
  stock: number;
  status: "Verified Available" | "Available" | "Planned" | "Sold";
  rating: number;
  sold: number;
  image: string;
  description: string;
  moisture: string;
  contamination: string;
  harvestWindow: string;
  minOrder: string;
  packaging: string;
  reviews: Review[];
};

export function moistureCondition(moisture: string) {
  const normalized = moisture.trim().toLowerCase();
  if (normalized === "dry" || normalized === "wet") return normalized === "dry" ? "Dry" : "Wet";
  const values = moisture.match(/\d+(?:\.\d+)?/g)?.map(Number) || [];
  if (!values.length) return "Not provided";
  const average = values.reduce((total, value) => total + value, 0) / values.length;
  return average <= 15 ? "Dry" : "Wet";
}

export const products: Product[] = [
  {
    id: "rs-karawang-01", name: "Grade A Dried Rice Straw", category: "Rice Straw",
    supplier: "Karawang Green Cooperative", location: "Karawang", price: 480000, stock: 320,
    status: "Verified Available", rating: 4.9, sold: 84, image: "/images/rice-straw.jpg",
    description: "Clean, sun-dried rice straw baled for biofuel and composite manufacturers.",
    moisture: "12-14%", contamination: "< 2%", harvestWindow: "Mar - Jun / Sep - Nov",
    minOrder: "5 tonnes", packaging: "Baled, 25 kg", reviews: [
      { id: "r1", name: "PT BioFiber", rating: 5, comment: "Consistent moisture and on-time delivery.", date: "12 Nov 2026" },
      { id: "r2", name: "GreenBoard Mills", rating: 5, comment: "Verified quality and clear documentation.", date: "28 Oct 2026" }
    ]
  },
  {
    id: "rh-subang-02", name: "Clean Rice Husk Biomass", category: "Rice Husk",
    supplier: "Subang Agro Network", location: "Subang", price: 365000, stock: 480,
    status: "Verified Available", rating: 4.8, sold: 126, image: "/images/rice-straw.jpg",
    description: "Dry rice husk suitable for biomass boilers and industrial briquettes.",
    moisture: "10-12%", contamination: "< 3%", harvestWindow: "Year-round", minOrder: "10 tonnes",
    packaging: "Bulk / bagged", reviews: [{ id: "r3", name: "Energi Jabar", rating: 5, comment: "Reliable supply partner.", date: "4 Nov 2026" }]
  },
  {
    id: "cc-cianjur-03", name: "Selected Dried Corn Cobs", category: "Corn Cobs",
    supplier: "Cianjur Tani Mandiri", location: "Cianjur", price: 520000, stock: 190,
    status: "Available", rating: 4.7, sold: 58, image: "/images/rice-straw.jpg",
    description: "Sorted and dried corn cobs for particleboard and biochar production.",
    moisture: "11-15%", contamination: "< 4%", harvestWindow: "Apr - Aug", minOrder: "8 tonnes",
    packaging: "Jumbo bag", reviews: []
  },
  {
    id: "ch-bandung-04", name: "Coir Coconut Husk", category: "Coconut Husk",
    supplier: "Bandung Circular Farm", location: "Bandung", price: 610000, stock: 140,
    status: "Verified Available", rating: 4.9, sold: 41, image: "/images/rice-straw.jpg",
    description: "High-fiber coconut husks for coir, growing media, and erosion products.",
    moisture: "15-18%", contamination: "< 2%", harvestWindow: "Year-round", minOrder: "5 tonnes",
    packaging: "Compressed bale", reviews: []
  },
  {
    id: "rs-indramayu-05", name: "Baled Rice Straw - Grade B", category: "Rice Straw",
    supplier: "Indramayu Farmer Collective", location: "Indramayu", price: 420000, stock: 260,
    status: "Available", rating: 4.6, sold: 72, image: "/images/rice-straw.jpg",
    description: "Cost-effective baled straw for pulp, bedding, and bulk industrial use.",
    moisture: "14-16%", contamination: "< 5%", harvestWindow: "Mar - Jun", minOrder: "8 tonnes",
    packaging: "Baled, 20 kg", reviews: []
  },
  {
    id: "rh-karawang-06", name: "Premium Rice Husk Chips", category: "Rice Husk",
    supplier: "Karawang Biomass Group", location: "Karawang", price: 390000, stock: 210,
    status: "Planned", rating: 4.5, sold: 35, image: "/images/rice-straw.jpg",
    description: "Upcoming harvest of screened rice husks for clean industrial combustion.",
    moisture: "10-13%", contamination: "< 2%", harvestWindow: "Jul - Sep", minOrder: "10 tonnes",
    packaging: "Loose bulk", reviews: []
  }
];
