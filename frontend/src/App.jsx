import { Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { Bookmark, HeartPulse, ScanLine, ShieldCheck } from "lucide-react";
import MedicineDetails from "./pages/MedicineDetails";
import MedicineScanner from "./pages/MedicineScanner";
import SavedMedicines from "./pages/SavedMedicines";
import { getSavedMedicines } from "./services/localMedicineStore";
import "./App.css";

function MedicineDetailsRoute() {
  const { state } = useLocation();

  if (!state?.result) {
    return <Navigate to="/" replace />;
  }

  return (
    <MedicineDetails result={state.result} imageUrl={state.imageUrl} />
  );
}

function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const savedCount = getSavedMedicines().length;

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="site-header-inner">
          <button
            type="button"
            className="site-brand"
            onClick={() => navigate("/")}
            aria-label="Go to MediScan AI scanner"
          >
            <span className="site-brand-icon">
              <HeartPulse size={20} aria-hidden="true" />
            </span>
            <span>MediScan <strong>AI</strong></span>
          </button>

          <nav className="site-nav" aria-label="Main navigation">
            <button
              type="button"
              className={`site-nav-link${location.pathname === "/" ? " is-active" : ""}`}
              onClick={() => navigate("/")}
            >
              <ScanLine size={16} aria-hidden="true" />
              Scanner
            </button>
            <button
              type="button"
              className={`site-nav-link${location.pathname === "/saved-medicines" ? " is-active" : ""}`}
              onClick={() => navigate("/saved-medicines")}
            >
              <Bookmark size={16} aria-hidden="true" />
              Saved
              {savedCount > 0 && <span className="count-badge">{savedCount}</span>}
            </button>
          </nav>
        </div>
      </header>

      <Routes>
        <Route path="/" element={<MedicineScanner />} />
        <Route path="/medicine-details" element={<MedicineDetailsRoute />} />
        <Route path="/saved-medicines" element={<SavedMedicines />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <footer className="site-footer">
        <div className="site-footer-inner">
          <div className="footer-grid">
            <div className="footer-brand">
              <button
                type="button"
                className="footer-brand-button"
                onClick={() => navigate("/")}
              >
                <span className="site-brand-icon">
                  <HeartPulse size={20} aria-hidden="true" />
                </span>
                <span>MediScan <strong>AI</strong></span>
              </button>
              <p>
                Making medicine identification easier with AI-assisted
                packaging analysis and accessible information.
              </p>
            </div>

            <div className="footer-links">
              <h3>Quick Links</h3>
              <button type="button" onClick={() => navigate("/")}>Home</button>
              <button type="button" onClick={() => navigate("/")}>Medicine Scanner</button>
              <button type="button" onClick={() => navigate("/saved-medicines")}>
                Saved Medicines
              </button>
            </div>

            <div className="footer-links">
              <h3>Our Platform</h3>
              <span>AI Medicine Recognition</span>
              <span>Image Analysis</span>
              <span>Medicine Information</span>
              <span>Privacy-Focused Processing</span>
            </div>

            <div className="footer-purpose">
              <h3>Our Purpose</h3>
              <p>
                Helping people understand medicine packaging while encouraging
                verification with a pharmacist or healthcare professional.
              </p>
              <span className="footer-privacy">
                <ShieldCheck size={16} aria-hidden="true" />
                Built with privacy in mind
              </span>
            </div>
          </div>

          <div className="footer-bottom">
            <p>© 2026 MediScan AI. All rights reserved.</p>
            <p>AI-assisted information. Not a substitute for professional medical advice.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
