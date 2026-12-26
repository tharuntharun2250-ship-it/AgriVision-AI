import { downloadDetectionPDF, downloadFarmPDF } from "./PDFReports";
import Auth from "./Auth";
import DiseaseGuidance from "./DiseaseGuidance";
import IrrigationCalculator from "./IrrigationCalculator";
import { useState, useEffect } from "react";
import {
  LayoutDashboard, ScanLine, Leaf, CloudSun,
  Sprout, Droplets, Bug, History, FileText,
  Settings, Menu, X, UploadCloud, Plus,
  Trash2, Download, RefreshCw, AlertTriangle,
  CheckCircle, MapPin, Thermometer, Wind,
  ArrowUpRight, Cpu, Activity
} from "lucide-react";
import "./App.css";

const API = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api").replace(/\/+$/, "");

const navigation = [
  ["Dashboard", LayoutDashboard],
  ["Disease Detection", ScanLine],
  ["Crop Health", Leaf],
  ["Weather", CloudSun],
  ["My Farms", Sprout],
  ["Irrigation", Droplets],
  ["Detection History", History],
  ["Reports", FileText],
  ["Settings", Settings]
];

const crops = [
  "Banana", "Groundnut", "Cauliflower",
  "Radish", "Chilli"
];

const pretty = value =>
  String(value || "").replaceAll("_", " ")
    .replace(/\b\w/g, c => c.toUpperCase());

async function request(path, options) {
    const token = sessionStorage.getItem("agrivision_token");
  const headers = new Headers(options?.headers || {});

  if (token) {
    headers.set("Authorization", "Bearer " + token);
  }

  const response = await fetch(API + path, {
    ...options,
    headers
  });

  if (response.status === 401) {
    sessionStorage.removeItem("agrivision_token");
    window.dispatchEvent(new Event("agrivision-session-expired"));
  }
  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      typeof data.detail === "string"
        ? data.detail : "Request failed"
    );
  }

  return data;
}

function Workspace({ user, onLogout }) {
  const [page, setPage] = useState("Dashboard");
  const [mobile, setMobile] = useState(false);
  const [dashboard, setDashboard] = useState(null);
  const [model, setModel] = useState(null);
  const [history, setHistory] = useState([]);
  const [farms, setFarms] = useState([]);
  const [error, setError] = useState("");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [weather, setWeather] = useState(null);
  const [coordinates, setCoordinates] = useState({
    latitude: "", longitude: ""
  });
  const [farm, setFarm] = useState({
    name: "", crop: "Banana", location: "", acres: ""
  });

  async function refresh() {
    try {
      const [d, m, h, f] = await Promise.all([
        request("/dashboard"),
        request("/model"),
        request("/history"),
        request("/farms")
      ]);
      setDashboard(d);
      setModel(m);
      setHistory(h);
      setFarms(f);
      setError("");
    } catch (e) {
      setError(e.message);
    }
  }

  useEffect(() => { refresh(); }, []);

  useEffect(() => {
    if (!file) {
      setPreview("");
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function navigate(name) {
    setPage(name);
    setMobile(false);
    setError("");
  }

  function selectImage(image) {
    if (!image) return;
    setFile(image);
    setResult(null);
    setError("");
  }

  async function detect() {
    if (!file) return;
    setBusy(true);
    setError("");
    setResult(null);

    try {
      const body = new FormData();

      body.append(
        "crop",
        document.getElementById("scan-crop")?.value || "auto"
      );

      body.append(
        "mode",
        document.getElementById("scan-mode")?.value || "enhanced"
      );
      body.append("file", file);
      const data = await request("/detect", {
        method: "POST", body
      });
      setResult(data);
      await refresh();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function addFarm(e) {
    e.preventDefault();
    try {
      await request("/farms", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
          ...farm, acres: Number(farm.acres)
        })
      });
      setFarm({
        name: "", crop: "Banana",
        location: "", acres: ""
      });
      await refresh();
    } catch (e) {
      setError(e.message);
    }
  }

  async function removeFarm(id) {
    if (!window.confirm("Delete this farm?")) return;
    try {
      await request("/farms/" + id, {method: "DELETE"});
      await refresh();
    } catch (e) {
      setError(e.message);
    }
  }

  async function loadWeather(lat, lon) {
    if (lat === "" || lon === "") {
      setError("Enter latitude and longitude.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      setWeather(await request(
        `/weather?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}`
      ));
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  function locate() {
    if (!navigator.geolocation) {
      setError("Location is unavailable.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      position => {
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;
        setCoordinates({latitude, longitude});
        loadWeather(latitude, longitude);
      },
      () => setError("Location denied. Enter coordinates manually.")
    );
  }

  function exportReport() {
    const escape = value => {
      let s = String(value ?? "");
      if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
      return '"' + s.replaceAll('"', '""') + '"';
    };

    const rows = [
      ["Scan ID", "Filename", "Date", "Condition", "Confidence", "Test AP50"]
    ];

    history.forEach(scan => {
      if (!scan.results.length) {
        rows.push([
          scan.id, scan.filename, scan.created_at,
          "No supported condition detected", "", ""
        ]);
      }
      scan.results.forEach(d => rows.push([
        scan.id, scan.filename, scan.created_at,
        d.label, d.confidence, d.test_ap50
      ]));
    });

    const blob = new Blob([
      rows.map(row => row.map(escape).join(",")).join("\n")
    ], {type: "text/csv;charset=utf-8"});

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "AgriVision-report.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const descriptions = {
    Dashboard: "Monitor your agriculture workspace.",
    "Disease Detection": "Screen crop images using your trained AI model.",
    "Crop Health": "Explore supported crop conditions and test performance.",
    Weather: "Live weather and seven-day agricultural forecasts.",
    "My Farms": "Manage your farms and crop records.",
    Irrigation: "Review weather indicators for irrigation planning.",
    "Detection History": "Review your previous AI scans.",
    Reports: "Export recorded crop screening results.",
    Settings: "Model information and application status."
  };

  const stat = (label, value, Icon) => (
    <div className="stat">
      <div className="stat-icon"><Icon size={22}/></div>
      <span>{label}</span>
      <strong>{value ?? "—"}</strong>
    </div>
  );

  function historyTable() {
    return history.length ? (
      <div className="table-wrap">
        <table>
          <thead><tr>
            <th>Image</th><th>Date</th>
            <th>Detected conditions</th><th>Results</th>
          </tr></thead>
          <tbody>
            {history.map(h => (
              <tr key={h.id}>
                <td>{h.filename}</td>
                <td>{new Date(h.created_at).toLocaleString()}</td>
                <td>{h.results.length}</td>
                <td>{h.results.length
                  ? [...new Set(h.results.map(r => pretty(r.label)))].join(", ")
                  : "No supported condition detected"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    ) : <div className="empty">No scans recorded yet.</div>;
  }

  function scanner(pestOnly = false) {
    const detections = result?.detections.filter(d =>
      !pestOnly || /insectpest|whitefly|flea_beetle/.test(d.label)
    ) || [];

    return <>
      <div className="notice">
        <AlertTriangle size={20}/>
        Experimental screening only. Results are not confirmed diagnoses.
        Chilli detection is particularly unreliable.
      </div>

      <div className="two-col">
        <section className="panel">
          <h2>Upload crop image</h2>

          <div className="scan-options">
            <label>
              Select crop
              <select id="scan-crop" defaultValue="auto">
                <option value="auto">Auto detect</option>
                <option value="banana">Banana</option>
                <option value="groundnut">Groundnut</option>
                <option value="chilli">Chilli</option>
                <option value="cauliflower">Cauliflower</option>
                <option value="radish">Radish</option>
              </select>
            </label>

            <label>
              Analysis mode
              <select id="scan-mode" defaultValue="enhanced">
                <option value="quick">Quick scan</option>
                <option value="enhanced">Enhanced scan</option>
              </select>
            </label>
          </div>

          <p className="muted">
            Enhanced scan uses multiple resolutions
            and close-up analysis where image size permits.
          </p>
          <label className="upload"
            onDragOver={e => e.preventDefault()}
            onDrop={e => {
              e.preventDefault();
              selectImage(e.dataTransfer.files[0]);
            }}>
            {preview
              ? <img src={preview} alt="Uploaded crop"/>
              : <><UploadCloud size={42}/>
                <strong>Click or drop an image</strong>
                <span>JPG, PNG or WEBP - up to 10 MB</span></>}
            <input type="file" accept="image/*"
              onChange={e => selectImage(e.target.files[0])}/>
          </label>
          <button className="primary full"
            disabled={!file || busy} onClick={detect}>
            <ScanLine size={19}/>
            {busy ? "Analyzing image..." : "Analyze crop"}
          </button>
        </section>

        <section className="panel">
          <h2>AI screening result</h2>
          {!result ? <div className="empty">
            <ScanLine size={42}/>
            Upload an image to begin analysis.
          </div> : <>
            <img className="result-image"
              src={result.annotated_image}
              alt="Model bounding boxes"/>

            <button
              className="primary ag-pdf-button"
              onClick={() => downloadDetectionPDF(
                result, user, file?.name
              )}
            >
              <Download size={18}/>
              Download Detection PDF
            </button>

            {result.warnings?.length > 0 && (
              <div className="scan-warnings">
                {result.warnings.map((warning, i) => (
                  <p key={i}>{warning}</p>
                ))}
              </div>
            )}

            {result.uncertain?.length > 0 && (
              <details className="uncertain-results">
                <summary>
                  Uncertain observations
                </summary>
                <p className="muted">
                  These predictions are below the confidence
                  threshold and are not confirmed conditions.
                </p>

                {result.uncertain.map((d, i) => (
                  <div key={i} className="uncertain-item">
                    <span>{d.label.replaceAll("_", " ")}</span>
                    <strong>{d.confidence}%</strong>
                  </div>
                ))}
              </details>
            )}
            <p className="muted">{result.message}</p>
            {pestOnly && <p className="muted">
              Image shows all model boxes; list is filtered to pests.
            </p>}
            {detections.length === 0 &&
              <p>No matching supported condition detected.</p>}
            {detections.map((d, i) => (
              <div className="detection" key={i}>
                <strong>{pretty(d.label)}</strong>
                <span>Model confidence: {d.confidence}%</span>
                <span>Class test AP50: {d.test_ap50}%</span>
                <small>{d.reliability} reliability</small>
<DiseaseGuidance label={d.label}/>
              </div>
            ))}
          </>}
        </section>
      </div>
    </>;
  }

  return (
    <div className="app">
      {mobile && <div className="overlay"
        onClick={() => setMobile(false)}/>}
      <aside className={`sidebar ${mobile ? "open" : ""}`}>
        <div className="brand">
          <div className="brand-icon"><Sprout size={28}/></div>
          <div><strong>AgriVision<span> AI</span></strong>
            <small>INTELLIGENT AGRICULTURE</small></div>
        </div>
        <div className="nav-label">WORKSPACE</div>
        <nav>
          {navigation.map(([name, Icon]) => (
            <button key={name}
              className={page === name ? "active" : ""}
              onClick={() => navigate(name)}>
              <Icon size={19}/>{name}
            </button>
          ))}
        </nav>
        <div className="sidebar-footer">
          <Cpu size={19}/>
          <div>Custom YOLO11n<small>Experimental model v1</small></div>
        </div>
      </aside>

      <main>
        <header>
          <button className="icon-button mobile-menu"
            onClick={() => setMobile(!mobile)}>
            {mobile ? <X/> : <Menu/>}
          </button>
          <div className="breadcrumb">Workspace / {page}</div>
          <div className="header-right">
            <span className="status">
              <i className={model ? "online" : ""}/>
              {model ? "Model connected" : "Not connected"}
            </span>
            <button className="icon-button" onClick={refresh}
              title="Refresh"><RefreshCw size={18}/></button>
          </div>
        </header>

        <div className="content">
          <div className="page-heading">
            <div className="eyebrow">AGRIVISION WORKSPACE</div>
            <h1>{page}</h1>
            <p>{descriptions[page]}</p>
          </div>

          {error && <div className="error">
            <AlertTriangle size={18}/>{error}
            <button onClick={() => setError("")}><X size={16}/></button>
          </div>}

          {page === "Dashboard" && <>
            <section className="hero">
              <div>
                <div className="hero-tag">AI-POWERED CROP SCREENING</div>
                <h2>Grow smarter.<br/>Farm with insight.</h2>
                <p>Explore crop health with a custom-trained
                  agricultural vision model.</p>
                <button className="primary"
                  onClick={() => navigate("Disease Detection")}>
                  Scan a crop <ArrowUpRight size={18}/>
                </button>
              </div>
              <Sprout className="hero-leaf" size={190}/>
            </section>

            <div className="stats">
              {stat("Total scans", dashboard?.total_scans, ScanLine)}
              {stat("Registered farms", dashboard?.total_farms, Sprout)}
              {stat("Total acres", dashboard?.total_acres, MapPin)}
              {stat("Model classes", dashboard?.model_classes, Leaf)}
            </div>

            <div className="two-col">
              <section className="panel">
                <h2>Model performance</h2>
                <p className="muted">Held-out dataset evaluation</p>
                {model && [
                  ["Precision", model.precision],
                  ["Recall", model.recall],
                  ["mAP@50", model.map50],
                  ["mAP@50-95", model.map50_95]
                ].map(([label, value]) => (
                  <div className="metric" key={label}>
                    <div><span>{label}</span>
                      <strong>{(value * 100).toFixed(1)}%</strong></div>
                    <div className="track"><i style={{
                      width: `${value * 100}%`
                    }}/></div>
                  </div>
                ))}
              </section>
              <section className="panel">
                <h2>Supported crops</h2>
                {crops.map(c => <div className="crop-row" key={c}>
                  <Leaf size={19}/>{c}
                  <span>{c === "Chilli" ? "Very limited" : "Experimental"}</span>
                </div>)}
              </section>
            </div>
            <section className="panel">
              <h2>Recent detection activity</h2>
              {historyTable()}
            </section>
          </>}

          {page === "Disease Detection" && scanner()}

          {page === "Crop Health" && <section className="panel">
            <h2>Supported conditions</h2>
            <p className="muted">Test AP50 is a detection metric,
              not diagnostic accuracy.</p>
            <div className="class-grid">
              {model?.classes.map(c => (
                <div className="class-card" key={c.id}>
                  <Leaf size={20}/>
                  <strong>{pretty(c.name)}</strong>
                  <span>Test AP50: {(c.test_ap50 * 100).toFixed(1)}%</span>
                  <small>{c.test_ap50 < 0.5
                    ? "Limited performance" : "Experimental"}</small>
                </div>
              ))}
            </div>
          </section>}

          {page === "My Farms" && <>
            <section className="panel">
              <h2>Add a farm</h2>
              <form className="farm-form" onSubmit={addFarm}>
                <input required placeholder="Farm name"
                  value={farm.name} onChange={e =>
                    setFarm({...farm, name: e.target.value})}/>
                <select value={farm.crop} onChange={e =>
                  setFarm({...farm, crop: e.target.value})}>
                  {crops.map(c => <option key={c}>{c}</option>)}
                  <option>Other</option>
                </select>
                <input placeholder="Village / district"
                  value={farm.location} onChange={e =>
                    setFarm({...farm, location: e.target.value})}/>
                <input required type="number" min="0.01"
                  step="any" placeholder="Area in acres"
                  value={farm.acres} onChange={e =>
                    setFarm({...farm, acres: e.target.value})}/>
                <button className="primary"><Plus size={18}/>Add farm</button>
              </form>
            </section>
            <div className="class-grid">
              {farms.map(f => <section className="panel" key={f.id}>
                <div className="farm-top">
                  <Sprout size={30}/>
                  <button className="icon-button"
                    onClick={() => removeFarm(f.id)}><Trash2 size={18}/></button>
                </div>
                <h2>{f.name}</h2>
                <p>{f.crop} - {f.acres} acres</p>
                <p className="muted">{f.location || "Location not set"}</p>
              </section>)}
            </div>
            {!farms.length && <div className="empty">No farms added yet.</div>}
          </>}

          {(page === "Weather" || page === "Irrigation") && <>
            <section className="panel">
              <h2>Farm location</h2>
              <form className="farm-form" onSubmit={e => {
                e.preventDefault();
                loadWeather(coordinates.latitude, coordinates.longitude);
              }}>
                <input type="number" step="any" required
                  placeholder="Latitude" value={coordinates.latitude}
                  onChange={e => setCoordinates({
                    ...coordinates, latitude: e.target.value
                  })}/>
                <input type="number" step="any" required
                  placeholder="Longitude" value={coordinates.longitude}
                  onChange={e => setCoordinates({
                    ...coordinates, longitude: e.target.value
                  })}/>
                <button className="primary" disabled={busy}>
                  {busy ? "Loading..." : "Get forecast"}
                </button>
                <button type="button" className="secondary"
                  onClick={locate}><MapPin size={17}/>Use my location</button>
              </form>
            </section>

            {weather && <>
              <div className="stats">
                {stat("Temperature", weather.current.temperature_2m + " °C", Thermometer)}
                {stat("Humidity", weather.current.relative_humidity_2m + "%", Droplets)}
                {stat("Wind speed", weather.current.wind_speed_10m + " km/h", Wind)}
                {stat("Precipitation", weather.current.precipitation + " mm", CloudSun)}
              </div>
              <section className="panel">
                <h2>Seven-day forecast</h2>
                <div className="table-wrap"><table>
                  <thead><tr>
                    <th>Date</th><th>Max temperature</th>
                    <th>Rainfall</th><th>Rain probability</th>
                    <th>Reference ET</th>
                  </tr></thead>
                  <tbody>{weather.daily.time.map((day, i) => (
                    <tr key={day}>
                      <td>{day}</td>
                      <td>{weather.daily.temperature_2m_max[i]} °C</td>
                      <td>{weather.daily.precipitation_sum[i]} mm</td>
                      <td>{weather.daily.precipitation_probability_max[i]}%</td>
                      <td>{weather.daily.et0_fao_evapotranspiration[i]} mm</td>
                    </tr>
                  ))}</tbody>
                </table></div>
                <p className="muted">Source: Open-Meteo</p>
              </section>
            </>}

            {page === "Irrigation" && <IrrigationCalculator weather={weather} farms={farms}/>}
{false && <section className="panel">
              <h2>Irrigation planning</h2>
              <p>Review forecast rainfall and reference
                evapotranspiration before scheduling irrigation.</p>
              <div className="notice">
                <AlertTriangle size={20}/>
                Exact water requirements cannot be calculated without
                crop stage, soil moisture, crop coefficient and irrigation efficiency.
              </div>
            </section>}
          </>}

          {page === "Detection History" && <section className="panel">
            <h2>Saved scans</h2>{historyTable()}
          </section>}

          {page === "Reports" && <section className="panel">
            <h2>Crop screening report</h2>

            <div className="ag-report-card">
              <FileText size={32}/>
              <div>
                <h3>Farm Summary Report</h3>
                <p>Farm details, workspace statistics and detection history.</p>
              </div>

              <button
                className="primary"
                onClick={() => downloadFarmPDF(
                  user, dashboard, farms, history
                )}
              >
                <Download size={18}/>Download PDF
              </button>
            </div>
            <p>Download professional PDF reports or export recorded scans as CSV.</p>
            <button className="primary" onClick={exportReport}>
              <Download size={18}/>Download CSV
            </button>
            {historyTable()}
          </section>}

          {page === "Settings" && <section className="panel">
                        <div className="ag-profile">
              <div className="ag-avatar">
                {user.name.charAt(0).toUpperCase()}
              </div>

              <div className="ag-profile-info">
                <h2>{user.name}</h2>
                <p>{user.email}</p>
                <span>Registered user</span>
              </div>

              <button className="ag-logout" onClick={onLogout}>
                Sign out
              </button>
            </div>

            <h2>System information</h2>
            <div className="crop-row"><Cpu/>Model: YOLO11n</div>
            <div className="crop-row"><Activity/>Training: 10 epochs</div>
            <div className="crop-row"><Leaf/>30 trained classes</div>
            <div className="crop-row"><CheckCircle/>
              {model ? "Backend connected" : "Backend unavailable"}
            </div>
            <p className="muted">
              Local experimental application. Not a substitute for
              agricultural expert advice.
            </p>
          </section>}

          <footer>AgriVision AI - Experimental agricultural intelligence</footer>
        </div>
      </main>
    </div>
  );
}

function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [sessionError, setSessionError] = useState("");

  useEffect(() => {
    function expired() {
      setUser(null);
    }

    window.addEventListener(
      "agrivision-session-expired", expired
    );

    async function restore() {
      const token = sessionStorage.getItem("agrivision_token");

      try {
        if (token) {
          const profile = await request("/auth/me");
          setUser(profile);
        }
      } catch (e) {
        setSessionError(e.message);
      } finally {
        setChecking(false);
      }
    }

    restore();

    return () => window.removeEventListener(
      "agrivision-session-expired", expired
    );
  }, []);

  async function logout() {
    try {
      await request("/auth/logout", { method: "POST" });
    } catch (e) {
      alert("Server logout could not be confirmed. Try again.");
      return;
    }

    sessionStorage.removeItem("agrivision_token");
    setUser(null);
  }

  if (checking) {
    return (
      <div className="ag-loading">
        <div className="ag-spinner"/>
        <h2>AgriVision AI</h2>
        <p>Preparing your workspace...</p>
      </div>
    );
  }

  if (!user) {
    return <Auth onLogin={setUser}/>;
  }

  return (
    <Workspace
      key={user.id}
      user={user}
      onLogout={logout}
    />
  );
}

export default App;





