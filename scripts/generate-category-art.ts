import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  Mountain,
  BrickWall,
  Sun,
  Waves,
  Bath,
  Cable,
  Building2,
  Package,
  Toilet,
  ShowerHead,
  GlassWater,
  Layers,
  PanelsTopLeft,
  FlaskConical,
  Gem,
  Grid2X2,
  PaintBucket,
  TreePine,
  Leaf,
  Drill,
  Wrench,
  Refrigerator,
  Wind,
  CookingPot,
  Armchair,
  ShieldCheck,
  House,
  Plug,
  HardHat,
  BadgePercent,
  Droplets,
} from "lucide-react";
const art = {
  aggregate: Mountain,
  bricks: BrickWall,
  solar: Sun,
  pump: Waves,
  bath: Bath,
  wire: Cable,
  steel: Building2,
  cement: Package,
  tap: Droplets,
  toilet: Toilet,
  shower: ShowerHead,
  basin: GlassWater,
  plumbing: Wrench,
  water: GlassWater,
  profile: Layers,
  glass: PanelsTopLeft,
  chemical: FlaskConical,
  stone: Gem,
  tiles: Grid2X2,
  paint: PaintBucket,
  wood: TreePine,
  bamboo: Leaf,
  equipment: Drill,
  tools: Wrench,
  appliance: Refrigerator,
  air: Wind,
  kitchen: CookingPot,
  furniture: Armchair,
  security: ShieldCheck,
  automation: House,
  electrical: Plug,
  services: HardHat,
  offers: BadgePercent,
};
const target = join(process.cwd(), "public", "images", "categories");
mkdirSync(target, { recursive: true });
for (const [name, Icon] of Object.entries(art)) {
  const icon = renderToStaticMarkup(
    createElement(Icon, {
      x: 110,
      y: 53,
      width: 100,
      height: 100,
      color: "#315c49",
      strokeWidth: 1.1,
    }),
  );
  writeFileSync(
    join(target, `${name}.svg`),
    `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="210" viewBox="0 0 320 210"><rect width="320" height="210" fill="#eff2e9"/><path d="M25 182h270M25 28h22M25 28v22M295 28h-22M295 28v22" stroke="#d2ddc8" fill="none"/><circle cx="160" cy="104" r="72" fill="#e5ebdb"/>${icon}<path d="M145 182h30" stroke="#c79744" stroke-width="3"/></svg>`,
  );
}
console.log(
  `Generated ${Object.keys(art).length} original category illustrations.`,
);
