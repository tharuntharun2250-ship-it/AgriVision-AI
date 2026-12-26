import { useState } from "react";
import { Droplets, Calculator, AlertTriangle } from "lucide-react";

export default function IrrigationCalculator({ weather, farms = [] }) {
  const [area, setArea] = useState("");
  const [crop, setCrop] = useState("Banana");
  const [stage, setStage] = useState("Vegetative");
  const [soil, setSoil] = useState("Red soil");
    const coefficients = {
    Banana: [0.5, 0.8, 1.1, 1.0],
    Groundnut: [0.4, 0.7, 1.15, 0.6],
    Chilli: [0.6, 0.85, 1.05, 0.9],
    Radish: [0.7, 0.85, 0.9, 0.85],
    Cauliflower: [0.7, 0.85, 1.05, 0.95],
    Tomato: [0.6, 0.85, 1.15, 0.8],
    Maize: [0.3, 0.75, 1.2, 0.6],
    Rice: [1.05, 1.1, 1.2, 0.9]
  };

  const stages = [
    "Initial", "Vegetative",
    "Mid-season", "Late-season"
  ];

  const kc = coefficients[crop]?.[
    stages.indexOf(stage)
  ] ?? "";
  const [method, setMethod] = useState("Drip");
  const [efficiency, setEfficiency] = useState("90");
  const [rain, setRain] = useState("0");
  const [plants, setPlants] = useState("");
  const [flow, setFlow] = useState("");
  const [day, setDay] = useState(0);

  const daily = weather?.daily;
  const et = daily?.et0_fao_evapotranspiration?.[day];
  const forecastRain = daily?.precipitation_sum?.[day];

  const valid =
    Number.isFinite(et) && et >= 0 &&
    area !== "" && Number(area) > 0 &&
    kc !== "" && Number(kc) > 0 && Number(kc) <= 2 &&
    rain !== "" && Number(rain) >= 0 &&
    Number(efficiency) > 0 && Number(efficiency) <= 100;

  const cropET = valid ? et * Number(kc) : 0;
  const net = valid ? Math.max(0, cropET - Number(rain)) : 0;
  const litres = valid
    ? net * Number(area) * 4046.856 / (Number(efficiency) / 100)
    : 0;

  const perPlant = Number(plants) > 0
    ? litres / Number(plants) : null;

  const duration = method === "Drip" &&
    perPlant !== null && Number(flow) > 0
    ? perPlant / Number(flow) : null;

  const format = n => Math.round(n).toLocaleString("en-IN");

  function selectFarm(id) {
    const farm = farms.find(f => String(f.id) === id);
    if (farm) {
      setArea(String(farm.acres));
      setCrop(farm.crop);
      
      setPlants("");
    }
  }

  function changeMethod(value) {
    setMethod(value);
    setEfficiency({
      Drip: "90",
      Sprinkler: "75",
      Flood: "60"
    }[value]);
  }

  return (
    <section className="panel irrigation-panel">
      <div className="irrigation-title">
        <div className="stat-icon"><Droplets size={26}/></div>
        <div>
          <h2>Smart Irrigation Calculator</h2>
          <p className="muted">
            Weather-based daily water requirement estimate
          </p>
        </div>
      </div>

      {!weather && (
        <div className="notice">
          <AlertTriangle size={20}/>
          Load the weather forecast above to calculate
          irrigation requirements.
        </div>
      )}

      <div className="irrigation-grid">

        <label>
          Select registered farm
          <select defaultValue=""
            onChange={e => selectFarm(e.target.value)}>
            <option value="">Manual entry</option>
            {farms.map(f => (
              <option key={f.id} value={f.id}>
                {f.name} - {f.acres} acres
              </option>
            ))}
          </select>
        </label>

        <label>
          Farm area (acres)
          <input type="number" min="0.01" step="any"
            value={area} placeholder="Enter farm area"
            onChange={e => setArea(e.target.value)}/>
        </label>

        <label>
          Crop
          <select value={crop} onChange={e => {
            setCrop(e.target.value);
            
          }}>
            {[...new Set([
              crop, "Banana", "Groundnut", "Chilli",
              "Radish", "Cauliflower", "Rice",
              "Tomato", "Maize", "Other"
            ])].map(c => <option key={c}>{c}</option>)}
          </select>
        </label>

        <label>
          Growth stage
          <select value={stage} onChange={e => {
            setStage(e.target.value);
            
          }}>
            <option>Initial</option>
            <option>Vegetative</option>
            <option>Mid-season</option>
            <option>Late-season</option>
          </select>
        </label>

        <label>
          Soil type
          <select value={soil}
            onChange={e => setSoil(e.target.value)}>
            <option>Red soil</option>
            <option>Black soil</option>
            <option>Sandy soil</option>
            <option>Clay soil</option>
            <option>Loamy soil</option>
          </select>
        </label>

        

        <label>
          Irrigation method
          <select value={method}
            onChange={e => changeMethod(e.target.value)}>
            <option>Drip</option>
            <option>Sprinkler</option>
            <option>Flood</option>
          </select>
        </label>

        

        <label>
          Forecast date
          <select value={day} onChange={e => {
            setDay(Number(e.target.value));
            setRain("0");
          }}>
            {daily?.time?.length
              ? daily.time.map((date, i) => (
                <option key={date} value={i}>{date}</option>
              ))
              : <option value={0}>Load weather first</option>}
          </select>
        </label>

        

        

        

        <label>
          Number of plants
          <input type="number" min="1"
            value={plants} placeholder="Optional"
            onChange={e => setPlants(e.target.value)}/>
        </label>

        {method === "Drip" && (
          <label>
            Total emitter flow per plant (L/hr)
            <input type="number" min="0.01" step="any"
              value={flow} placeholder="Optional"
              onChange={e => setFlow(e.target.value)}/>
          </label>
        )}

      </div>

          <p className="muted">
      Water requirements are estimated automatically
      using crop type, growth stage, irrigation method
      and weather data. Effective rainfall is assumed
      to be zero. Unsupported crops cannot be calculated.
      Confirm actual soil moisture before watering.
    </p>

      {valid ? (
        <div className="irrigation-results">
          <div className="water-total">
            <Calculator size={28}/>
            <span>Estimated daily irrigation volume</span>
            <strong>{format(litres)} L</strong>
            <small>{crop} - {area} acres - {method}</small>
          </div>

          <div className="water-metrics">
            <div>
              <span>Crop evapotranspiration</span>
              <strong>{cropET.toFixed(2)} mm</strong>
            </div>
            <div>
              <span>Net water requirement</span>
              <strong>{net.toFixed(2)} mm</strong>
            </div>
            <div>
              <span>Water per plant</span>
              <strong>{perPlant === null
                ? "Not calculated"
                : perPlant.toFixed(2) + " L"}</strong>
            </div>
            <div>
              <span>Drip runtime per zone</span>
              <strong>{duration === null
                ? "Not calculated"
                : duration.toFixed(2) + " hrs"}</strong>
            </div>
          </div>
        </div>
      ) : (
        <div className="empty">
          Enter valid farm details and load weather
          to calculate water requirements.
        </div>
      )}

      <div className="notice">
        <AlertTriangle size={20}/>
        Planning estimate only. Check actual soil moisture,
        drainage, root depth and crop condition before irrigation.
        Efficiency values are assumptions. Runtime assumes
        uniform emitter flow within each irrigation zone.
      </div>
    </section>
  );
}

