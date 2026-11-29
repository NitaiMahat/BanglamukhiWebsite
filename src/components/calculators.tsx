"use client";
import { useTranslation } from "@/lib/use-translation";

import { useState } from "react";
import {
  Calculator,
  Ruler,
  Droplets,
  Building2,
  ShoppingBag,
} from "lucide-react";
import {
  steelWeight,
  tankCapacity,
  budgetEstimate,
  validInputs,
} from "@/lib/calculators";

import { addToBasket } from "@/lib/store";
import { useCatalogProducts } from "./business-provider";
import { verifiedPrice } from "@/lib/public-pricing";
import Link from "@/components/site-link";
export function Calculators() {
  const { tr, money, number } = useTranslation();
  const products = useCatalogProducts();
  const [diam, setDiam] = useState(12),
    [length, setLength] = useState(12),
    [count, setCount] = useState(10),
    [bags, setBags] = useState(50),
    [cementRate, setCementRate] = useState(0),
    [shape, setShape] = useState<"cylinder" | "rectangle">("cylinder"),
    [a, setA] = useState(1),
    [b, setB] = useState(1),
    [height, setHeight] = useState(1.5),
    [area, setArea] = useState(1000),
    [rate, setRate] = useState(0),
    [floors, setFloors] = useState(1),
    [contingency, setContingency] = useState(10);
  const steel = products.find(
    (p) => p.category === "steel" && p.name.includes(`${diam}mm`),
  );
  const cement = products.find((p) => p.id === "p9");
  const weight = steelWeight(diam, length, count),
    capacity = tankCapacity(shape, a, b, height),
    budget = budgetEstimate(area, rate, floors, contingency);
  const steelValid =
    validInputs([diam, length, count]) &&
    Number.isInteger(count) &&
    length <= 24 &&
    count <= 5000;
  const cementValid = validInputs([bags, cementRate]) && Number.isInteger(bags);
  const tankValid =
    validInputs([a, height, ...(shape === "rectangle" ? [b] : [])]) &&
    Math.max(a, b, height) <= 100;
  const budgetValid =
    validInputs([area, rate, floors]) &&
    Number.isInteger(floors) &&
    floors <= 30 &&
    contingency >= 0 &&
    contingency <= 50;
  return (
    <div className="container calculator-page">
      <p className="notice" style={{ marginTop: 0, marginBottom: 30 }}>
        {tr(
          "These calculators provide planning estimates, not professional engineering advice. Actual quantities, weights and costs vary. Consult a qualified engineer for structural design. All prices are demo data.",
        )}
      </p>
      <div className="calculator-grid">
        <section className="calculator-card" id="steel">
          <div className="calculator-title">
            <Ruler size={29} />
            <h2>{tr("Steel weight calculator")}</h2>
          </div>
          <label className="field">
            {tr("Rod diameter")}
            <select value={diam} onChange={(e) => setDiam(+e.target.value)}>
              {[8, 10, 12, 16, 20, 25].map((d) => (
                <option value={d} key={d}>
                  {tr(d)} {tr(" mm")}
                </option>
              ))}
            </select>
          </label>
          <div className="form-grid">
            <label className="field">
              {tr("Length per rod (meters)")}
              <input
                type="number"
                min="0.1"
                max="24"
                step="0.1"
                value={length || ""}
                onChange={(e) => setLength(+e.target.value)}
              />
            </label>
            <label className="field">
              {tr("Number of rods")}
              <input
                type="number"
                min="1"
                max="5000"
                step="1"
                value={count || ""}
                onChange={(e) => setCount(+e.target.value)}
              />
            </label>
          </div>
          <div className="calc-output" aria-live="polite">
            <span>{tr("Estimated total weight")}</span>
            <strong>
              {tr(steelValid ? number(weight) : "—")}
              {tr(" ")}
              {tr("kg")}
            </strong>
            <small>
              {tr(
                steelValid && steel && verifiedPrice(steel)
                  ? tr("{v0} at {v1} / kg", {
                      v0: money(weight * steel.price),
                      v1: money(steel.price),
                    })
                  : "Add this estimate to your material list to request a current price.",
              )}
            </small>
          </div>
          <button
            className="btn"
            disabled={!steelValid || !steel || weight > 100000}
            onClick={() =>
              steel && addToBasket(steel, Math.ceil(weight * 100) / 100)
            }
          >
            <ShoppingBag size={17} />
            {tr("Add estimated steel to quote")}
          </button>
          <p className="fine-print">
            {tr(
              "Formula: diameter² ÷ 162 × length × rods. Diameter in mm, length in meters. The basket rounds weight up to 0.01 kg.",
            )}
          </p>
        </section>
        <section className="calculator-card" id="cement">
          <div className="calculator-title">
            <Calculator size={29} />
            <h2>{tr("Cement cost calculator")}</h2>
          </div>
          <label className="field">
            {tr("Number of 50 kg bags")}
            <input
              type="number"
              min="1"
              max="100000"
              step="1"
              value={bags || ""}
              onChange={(e) => setBags(+e.target.value)}
            />
          </label>
          <label className="field">
            {tr("Planning price per bag (NPR)")}
            <input
              type="number"
              min="1"
              max="100000"
              step="0.01"
              value={cementRate || ""}
              onChange={(e) => setCementRate(+e.target.value)}
            />
          </label>
          <div className="calc-output" aria-live="polite">
            <span>{tr("Estimated cement cost")}</span>
            <strong>{tr(cementValid ? money(bags * cementRate) : "—")}</strong>
            <small>
              {tr(
                cementValid
                  ? tr("{v0} bags · {v1} kg total", {
                      v0: bags,
                      v1: number(bags * 50),
                    })
                  : "Enter a whole number of bags and a positive price.",
              )}
            </small>
          </div>
          <button
            className="btn"
            disabled={!cementValid || !cement}
            onClick={() => cement && addToBasket(cement, bags)}
          >
            <ShoppingBag size={17} />
            {tr("Add cement bags to quote")}
          </button>
          <p className="fine-print">
            {tr(
              "Your planning rate is not a shop price. Request current pricing with your material list.",
            )}
          </p>
        </section>
        <section className="calculator-card" id="tank">
          <div className="calculator-title">
            <Droplets size={29} />
            <h2>{tr("Water tank capacity")}</h2>
          </div>
          <label className="field">
            {tr("Tank shape")}
            <select
              value={shape}
              onChange={(e) => setShape(e.target.value as typeof shape)}
            >
              <option value="cylinder">{tr("Cylindrical tank")}</option>
              <option value="rectangle">{tr("Rectangular tank")}</option>
            </select>
          </label>
          <div className="form-grid">
            <label className="field">
              {tr(
                shape === "cylinder" ? "Internal diameter" : "Internal length",
              )}
              {tr(" ")}
              {tr("(m)")}
              <input
                type="number"
                min=".1"
                max="100"
                step=".1"
                value={a || ""}
                onChange={(e) => setA(+e.target.value)}
              />
            </label>
            {shape === "rectangle" && (
              <label className="field">
                {tr("Internal width (m)")}
                <input
                  type="number"
                  min=".1"
                  max="100"
                  step=".1"
                  value={b || ""}
                  onChange={(e) => setB(+e.target.value)}
                />
              </label>
            )}
            <label className="field">
              {tr("Water height (m)")}
              <input
                type="number"
                min=".1"
                max="100"
                step=".1"
                value={height || ""}
                onChange={(e) => setHeight(+e.target.value)}
              />
            </label>
          </div>
          <div className="calc-output" aria-live="polite">
            <span>{tr("Estimated geometric capacity")}</span>
            <strong>
              {tr(tankValid ? number(Math.round(capacity)) : "—")}{" "}
              {tr(" liters")}
            </strong>
            <small>
              {tr(
                "Usable capacity may be lower due to freeboard and fittings.",
              )}
            </small>
          </div>
          <Link className="btn btn-outline" href="/categories/tanks">
            {tr("Find a water tank")}
          </Link>
          {tankValid &&
            products.find(
              (p) =>
                p.category === "tanks" && parseInt(p.variants[0]) >= capacity,
            ) && (
              <button
                className="btn full"
                style={{ marginTop: 12 }}
                onClick={() => {
                  const tank = products
                    .filter(
                      (p) =>
                        p.category === "tanks" &&
                        parseInt(p.variants[0]) >= capacity,
                    )
                    .sort(
                      (x, y) =>
                        parseInt(x.variants[0]) - parseInt(y.variants[0]),
                    )[0];
                  if (tank) addToBasket(tank);
                }}
              >
                {tr("Add nearest suitable demo tank")}
              </button>
            )}
          <p className="fine-print">
            {tr(
              "Dimensions are internal meters. 1 cubic meter = 1,000 liters. Compare nominal tank capacity before purchasing.",
            )}
          </p>
        </section>
        <section className="calculator-card" id="budget">
          <div className="calculator-title">
            <Building2 size={29} />
            <h2>{tr("Construction budget estimator")}</h2>
          </div>
          <div className="form-grid">
            <label className="field">
              {tr("Area per floor (sq ft)")}
              <input
                type="number"
                min="1"
                max="100000"
                value={area || ""}
                onChange={(e) => setArea(+e.target.value)}
              />
            </label>
            <label className="field">
              {tr("Number of floors")}
              <input
                type="number"
                min="1"
                max="30"
                step="1"
                value={floors || ""}
                onChange={(e) => setFloors(+e.target.value)}
              />
            </label>
            <label className="field">
              {tr("Planning rate (NPR / sq ft)")}
              <input
                type="number"
                min="1"
                max="100000"
                value={rate || ""}
                onChange={(e) => setRate(+e.target.value)}
              />
            </label>
            <label className="field">
              {tr("Contingency (%)")}
              <input
                type="number"
                min="0"
                max="50"
                value={contingency}
                onChange={(e) => setContingency(+e.target.value)}
              />
            </label>
          </div>
          <div className="calc-output" aria-live="polite">
            <span>{tr("Indicative project budget")}</span>
            <strong>{tr(budgetValid ? money(budget) : "—")}</strong>
            <small>
              {tr(
                budgetValid
                  ? tr("{v0} sq ft including {v1}% contingency", {
                      v0: number(area * floors),
                      v1: contingency,
                    })
                  : "Use positive inputs, whole floors (1–30), and contingency of 0–50%.",
              )}
            </small>
          </div>
          <Link className="btn btn-outline" href="/quotation">
            {tr("Start a material quotation")}
          </Link>
          <p className="fine-print">
            {tr(
              "Illustrative rate only, not a Nepal market benchmark. Scope depends on the rate you enter; land, design, permits, taxes and site work are not separately calculated. This estimate cannot determine structural material quantities.",
            )}
          </p>
        </section>
      </div>
    </div>
  );
}
