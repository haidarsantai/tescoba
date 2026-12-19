export type Category = "Rice Straw" | "Rice Husk" | "Corn Cobs" | "Coconut Husk";

export type Review = {
  id: string;
  name: string;
  rating: number;
  comment: string;
  date: string;
  helpfulBy?: string[];
  reviewerId?: string;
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

export function getAverageRating(reviews: Review[], fallback = 0) {
  return reviews.length
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
    : fallback;
}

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
    status: "Verified Available", rating: 4.8, sold: 84, image: "/images/rice-straw.jpg",
    description: "Clean, sun-dried rice straw baled for biofuel and composite manufacturers.",
    moisture: "12-14%", contamination: "< 2%", harvestWindow: "Mar - Jun / Sep - Nov",
    minOrder: "5 tonnes",     packaging: "Baled, 25 kg", reviews: [
      { id: "rs-karawang-01-r5", name: "Nusantara Biofiber", rating: 5, comment: "The bales arrived clean, dry, and ready for our production line.", date: "12 Dec 2026" },
      { id: "rs-karawang-01-r4", name: "Jawa Composite Works", rating: 4, comment: "Reliable quality overall; a few bundles could have been secured more tightly.", date: "2 Dec 2026" },
      { id: "r1", name: "PT BioFiber", rating: 5, comment: "Consistent moisture and on-time delivery.", date: "12 Nov 2026" },
      { id: "rs-karawang-01-r3", name: "Circular Materials Indonesia", rating: 5, comment: "Clear batch documentation made receiving straightforward.", date: "4 Nov 2026" },
      { id: "r2", name: "GreenBoard Mills", rating: 5, comment: "Verified quality and clear documentation.", date: "28 Oct 2026" }
    ]
  },
  {
    id: "rh-subang-02", name: "Clean Rice Husk Biomass", category: "Rice Husk",
    supplier: "Subang Agro Network", location: "Subang", price: 365000, stock: 480,
    status: "Verified Available", rating: 4.8, sold: 126, image: "/images/rice-husk.jpeg",
    description: "Dry rice husk suitable for biomass boilers and industrial briquettes.",
    moisture: "10-12%", contamination: "< 3%", harvestWindow: "Year-round", minOrder: "10 tonnes",
    packaging: "Bulk / bagged", reviews: [
      { id: "rh-subang-02-r1", name: "Jabar Bioenergy", rating: 5, comment: "Consistent husk grade across the latest shipment.", date: "13 Dec 2026" },
      { id: "rh-subang-02-r2", name: "Citra Briquette Works", rating: 4, comment: "Bulk delivery was dependable; clearer arrival updates would help.", date: "6 Dec 2026" },
      { id: "rh-subang-02-r3", name: "Energi Nusantara", rating: 5, comment: "Moisture was suitable for our boiler-feed blend.", date: "21 Nov 2026" },
      { id: "rh-subang-02-r4", name: "EcoKiln Manufacturing", rating: 5, comment: "The bagged option made receiving and storage straightforward.", date: "11 Nov 2026" },
      { id: "r3", name: "Energi Jabar", rating: 5, comment: "Reliable supply partner.", date: "4 Nov 2026" },
    ]
  },
  {
    id: "cc-cianjur-03", name: "Selected Dried Corn Cobs", category: "Corn Cobs",
    supplier: "Cianjur Tani Mandiri", location: "Cianjur", price: 520000, stock: 190,
    status: "Available", rating: 4.6, sold: 58, image: "/images/corn-cobs.webp",
    description: "Sorted and dried corn cobs for particleboard and biochar production.",
    moisture: "11-15%", contamination: "< 4%", harvestWindow: "Apr - Aug", minOrder: "8 tonnes",
    packaging: "Jumbo bag", reviews: [
      { id: "cc-cianjur-03-r1", name: "West Java Biochar", rating: 5, comment: "The dried cobs were clean and well suited to our batch process.", date: "15 Dec 2026" },
      { id: "cc-cianjur-03-r2", name: "Cianjur Boardworks", rating: 5, comment: "Sorting was consistent and the order arrived within the agreed window.", date: "7 Dec 2026" },
      { id: "cc-cianjur-03-r3", name: "TerraCarbon Industries", rating: 5, comment: "Good material quality with useful supplier communication.", date: "29 Nov 2026" },
      { id: "cc-cianjur-03-r4", name: "AgroPanel Nusantara", rating: 4, comment: "The cobs processed well, though size consistency could improve.", date: "20 Nov 2026" },
      { id: "cc-cianjur-03-r5", name: "GreenKiln Resources", rating: 4, comment: "A dependable local source for dried corn cobs.", date: "8 Nov 2026" },
    ]
  },
  {
    id: "ch-bandung-04", name: "Coir Coconut Husk", category: "Coconut Husk",
    supplier: "Bandung Circular Farm", location: "Bandung", price: 610000, stock: 140,
    status: "Verified Available", rating: 4.8, sold: 41, image: "/images/coconut-husk.jpeg",
    description: "High-fiber coconut husks for coir, growing media, and erosion products.",
    moisture: "15-18%", contamination: "< 2%", harvestWindow: "Year-round", minOrder: "5 tonnes",
    packaging: "Compressed bale", reviews: [
      { id: "ch-bandung-04-r1", name: "CoirCraft Indonesia", rating: 5, comment: "Strong fiber and clean compressed bales made processing easy.", date: "14 Dec 2026" },
      { id: "ch-bandung-04-r2", name: "Bumi Grow Media", rating: 5, comment: "Consistent husk quality and smooth coordination with the supplier.", date: "5 Dec 2026" },
      { id: "ch-bandung-04-r3", name: "Bandung Erosion Control", rating: 5, comment: "The material met our requirements for coir products.", date: "26 Nov 2026" },
      { id: "ch-bandung-04-r4", name: "Rooted Substrates", rating: 5, comment: "Reliable volume and clear updates throughout fulfillment.", date: "16 Nov 2026" },
      { id: "ch-bandung-04-r5", name: "GreenSlope Materials", rating: 4, comment: "Good fibers; bale wrapping could be more durable for transit.", date: "3 Nov 2026" },
    ]
  },
  {
    id: "rs-indramayu-05", name: "Baled Rice Straw - Grade B", category: "Rice Straw",
    supplier: "Indramayu Farmer Collective", location: "Indramayu", price: 420000, stock: 260,
    status: "Available", rating: 4.6, sold: 72, image: "/images/rice-straw.jpg",
    description: "Cost-effective baled straw for pulp, bedding, and bulk industrial use.",
    moisture: "14-16%", contamination: "< 5%", harvestWindow: "Mar - Jun", minOrder: "8 tonnes",
    packaging: "Baled, 20 kg", reviews: [
      { id: "rs-indramayu-05-r1", name: "PulpLink Industries", rating: 5, comment: "A practical, cost-effective straw supply for our pulp blend.", date: "16 Dec 2026" },
      { id: "rs-indramayu-05-r2", name: "AgriBedding Supply", rating: 5, comment: "Bales arrived on schedule and were easy to unload.", date: "8 Dec 2026" },
      { id: "rs-indramayu-05-r3", name: "Nusa Fiber Products", rating: 5, comment: "The listed stock was accurate and the straw handled well.", date: "30 Nov 2026" },
      { id: "rs-indramayu-05-r4", name: "Rural Paper Co.", rating: 4, comment: "Good value for bulk use; moisture varied slightly between bales.", date: "19 Nov 2026" },
      { id: "rs-indramayu-05-r5", name: "West Java Renewables", rating: 4, comment: "Reliable supply, with room to improve bundle uniformity.", date: "6 Nov 2026" },
    ]
  },
  {
    id: "rh-karawang-06", name: "Premium Rice Husk Chips", category: "Rice Husk",
    supplier: "Karawang Biomass Group", location: "Karawang", price: 390000, stock: 210,
    status: "Planned", rating: 4.4, sold: 35, image: "/images/rice-husk.jpeg",
    description: "Upcoming harvest of screened rice husks for clean industrial combustion.",
    moisture: "10-13%", contamination: "< 2%", harvestWindow: "Jul - Sep", minOrder: "10 tonnes",
    packaging: "Loose bulk", reviews: [
      { id: "rh-karawang-06-r1", name: "BoilerWorks Jabar", rating: 5, comment: "The chip size and screening are promising for our combustion tests.", date: "17 Dec 2026" },
      { id: "rh-karawang-06-r2", name: "Karawang Green Energy", rating: 5, comment: "Helpful advance updates for planning the upcoming harvest supply.", date: "9 Dec 2026" },
      { id: "rh-karawang-06-r3", name: "ThermalCycle Industries", rating: 4, comment: "A good specification; we would like confirmation once stock is ready.", date: "1 Dec 2026" },
      { id: "rh-karawang-06-r4", name: "Jaya Biomass Systems", rating: 4, comment: "The planned volume fits our needs, pending final quality checks.", date: "22 Nov 2026" },
      { id: "rh-karawang-06-r5", name: "EcoHeat Solutions", rating: 4, comment: "Clear listing details and a useful option for the next procurement cycle.", date: "10 Nov 2026" },
    ]
  }
];
