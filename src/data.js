import {
  ShoppingBag,
  Warehouse,
  Wrench,
  Shirt,
  Utensils,
  Fuel,
  Scissors,
  PenTool,
  Crosshair,
  Martini,
  Landmark,
  Banknote,
  Gem,
  Dumbbell,
  TrainFront,
  Zap,
  Bus,
  CarFront,
  Vault,
  Trophy,
  Flag,
  Camera,
  Bike,
  Star,
  Layers,
  Ghost,
} from "lucide-react";
import raw from "./locations.json";
import districts from "./districts.json";

export const categories = [
  ["shop", "Shops", ShoppingBag, "#ff61ae"],
  ["garage", "Garages", Warehouse, "#52e5fa"],
  ["service", "Auto Services", Wrench, "#ffac50"],
  ["clothing", "Clothing Stores", Shirt, "#bb8aff"],
  ["food", "Food & Drink", Utensils, "#ffd663"],
  ["gas", "Gas Stations", Fuel, "#4ce7ac"],
  ["gun", "Gun Stores", Crosshair, "#ff626b"],
  ["salon", "Barbers & Salons", Scissors, "#6eb6ff"],
  ["tattoo", "Tattoo Parlors", PenTool, "#e885ff"],
  ["night", "Bars & Clubs", Martini, "#ff73a8"],
  ["bank", "Banks & Loans", Landmark, "#5befaa"],
  ["jewelry", "Jewelry & Pawn", Gem, "#6aebff"],
  ["gym", "Gyms", Dumbbell, "#ff825d"],
  ["train", "Trains & Ferries", TrainFront, "#919cff"],
  ["landmark", "Landmarks", Camera, "#ffb86b"],
  ["cash", "ATMs", Banknote, "#7bea8e"],
  ["charge", "EV Chargers", Zap, "#c8e662"],
  ["bus", "Bus Stops", Bus, "#85bbff"],
  ["cars", "Special Vehicles", CarFront, "#37dcd5"],
  ["sport", "Sports & Activities", Trophy, "#ffbd61"],
  ["race", "Races", Flag, "#ff916e"],
  ["stunt", "Stunts", Bike, "#70cafa"],
  ["collect", "Collectibles", Star, "#f5c766"],
  ["card", "Collectible Cards", Layers, "#c596ff"],
  ["safes", "Safes", Vault, "#6de4cf"],
  ["secret", "Easter Eggs", Ghost, "#ab9aff"],
].map(([key, label, Icon, color], index) => ({
  key,
  label,
  Icon,
  color,
  index,
  count: 0,
}));

export const types = Object.fromEntries(categories.map((c) => [c.key, c]));
const places = districts.filter(
  (d) =>
    (d.imp === "local" && d.name !== "Leonida") ||
    ["Ambrosia", "Port Gellhorn", "Grassrivers"].includes(d.name),
);
const generic = {
  cash: "ATM",
  bus: "Bus Stop",
  charge: "EV Charger",
  safes: "Safe",
};
export const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
export const locations = raw.map(([key, x, y, name, type], id) => {
  const category = types[key];
  category.count++;
  let dist = Infinity,
    near;
  for (const d of places) {
    const distance = (d.x - x) ** 2 + (d.y - y) ** 2;
    if (distance < dist) {
      near = d.name;
      dist = distance;
    }
  }
  if (!name || name === "Safe")
    name = (generic[key] || type) + " #" + category.count;
  const area =
    x > -3000 && y > -3000 && y < 2750
      ? "Vice City"
      : y < -5200
        ? "Leonida Keys"
        : "";
  const search = norm(
    [
      name,
      type,
      near,
      area,
      category.label,
      key === "gun" ? "Ammu-Nation" : "",
    ].join(" "),
  );
  return { category, key, id, x, y, name, type, near, search };
});
// Spread different categories across the map, favoring less common services.
const priority = (p) =>
  ((p.id * 0.61803398875) % 1) *
  Math.sqrt(p.category.count) *
  (p.category.index >= 15
    ? 12
    : p.key === "garage"
      ? 0.16
      : p.key === "shop"
        ? 0.34
        : p.key === "clothing"
          ? 0.6
          : 1);
export const ranked = locations
  .slice()
  .sort((a, b) => priority(a) - priority(b));
