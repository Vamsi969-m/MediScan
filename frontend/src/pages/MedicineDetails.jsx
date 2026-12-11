import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Package,
  ShieldCheck,
  AlertTriangle,
  Thermometer,
  Clock,
  Pill,
  Info,
  CheckCircle,
  Camera,
  ChevronRight,
  Activity,
  Bookmark,
  BookmarkCheck,
  Download,
  ArrowLeft,
} from "lucide-react";

import MedicineSummary from "../components/MedicineSummary";
import {
  addMedicineToHistory,
  isMedicineSaved,
  removeSavedMedicine,
  saveMedicine,
} from "../services/localMedicineStore";

const sampleMedicine = {
  identified: true,
  confidence: "high",
  medicineName: "Quetiapin Sandoz Filmomh Tabl 30 X 100mg",
  brandName: "Sandoz",
  genericName: "Quetiapine fumarate",
  manufacturer: "Sandoz",
  strength: "100 mg",
  dosageForm: "Film-coated tablet",
  activeIngredients: [
    {
      name: "Quetiapine fumarate",
      strength: "100 mg",
      roleInPlainLanguage: "Active ingredient identified from the sample label.",
    },
  ],
  extractedText: [
    "Quetiapin Sandoz",
    "100 mg",
    "30 tablets",
  ],
  unreadableOrMissing: [],
  imageQuality: {
    retakeRecommended: false,
    issues: [],
  },
  identificationReason:
    "The product name, brand and strength are readable in the sample image.",
  marketDetails: {
    estimatedPrice: null,
    currency: "Not verified",
    packageQuantity: "30 tablets",
    marketAvailability: "Not verified",
  },
  everydayGuide: {
    overviewAndUsageParagraph:
      "This product contains quetiapine. Its approved uses and suitability should be confirmed using an authoritative medicine reference and a healthcare professional.",
    ingredientsExplainedParagraph:
      "Quetiapine fumarate is the active ingredient shown in this sample product. Ask a pharmacist or doctor if you need an explanation of how it works.",
    thingsCommonPeopleShouldKnow: [
      "Follow the prescription and instructions provided by your doctor.",
      "Do not change the dose or stop taking it without medical advice.",
      "Check the expiry date before using the medicine.",
      "Keep medicines away from children.",
    ],
  },
  step6Purpose: {
    overallPurpose:
      "The product contains quetiapine. Confirm its prescribed purpose with your doctor.",
    symptomPoints: [
      {
        symptom: "Headache",
        appliesToThisMedicine: false,
        purposeExplanation: "This should not be assumed to be a headache treatment.",
      },
      {
        symptom: "Sleep problems",
        appliesToThisMedicine: false,
        purposeExplanation: "Do not use this medicine as a sleep aid unless specifically prescribed.",
      },
    ],
  },
  uses: [],
  ageSuitability: "Not verified — consult a healthcare professional.",
  duration: "Follow the duration specified by your prescriber.",
  storage: {
    temperature: "Not verified from the uploaded image.",
    instructions: [
      "Check the original package leaflet for storage instructions.",
    ],
  },
  suggestions: [
    "Save this medicine to your medicine list.",
    "Add an expiry-date reminder after checking the package.",
  ],
  warnings: [
    "Use only as prescribed by a qualified healthcare professional.",
    "Do not share prescription medicines with others.",
  ],
};

function InfoRow({ label, value }) {
  return (
    <div className="info-row">
      <span className="info-label">{label}</span>
      <span className="info-value">{value || "Not verified"}</span>
    </div>
  );
}

function SectionCard({ title, icon: Icon, children }) {
  return (
    <section className="card">
      <header className="card-head">
        {Icon && <Icon size={19} className="card-icon" aria-hidden="true" />}
        <h2 className="card-title">{title}</h2>
      </header>
      {children}
    </section>
  );
}

export default function MedicineDetails({ result, imageUrl }) {
  const navigate = useNavigate();
  // Use the sample data until the API result is connected.
  const medicine = result || sampleMedicine;

  const [activeTab, setActiveTab] = useState("summary");
  const [saved, setSaved] = useState(() => isMedicineSaved(medicine));
  const [notice, setNotice] = useState("");

  useEffect(() => {
    addMedicineToHistory(medicine);
  }, [medicine]);

  const getSavedId = () => [
    medicine.medicineName,
    medicine.brandName,
    medicine.genericName,
    medicine.strength,
  ].filter(Boolean).join("|");

  const handleSave = () => {
    if (saved) {
      removeSavedMedicine(getSavedId());
      setSaved(false);
      setNotice("Medicine removed from saved items.");
      return;
    }

    const didSave = saveMedicine(medicine);
    setSaved(didSave);
    setNotice(didSave
      ? "Medicine saved on this device."
      : "This medicine is already saved.");
  };

  const handleDownload = () => {
    const lines = [
      "MEDISCAN AI - MEDICINE REPORT",
      "",
      `Medicine: ${medicine.medicineName || "Not verified"}`,
      `Brand: ${medicine.brandName || "Not verified"}`,
      `Generic name: ${medicine.genericName || "Not verified"}`,
      `Strength: ${medicine.strength || "Not verified"}`,
      `Dosage form: ${medicine.dosageForm || "Not verified"}`,
      `Confidence: ${medicine.confidence || "Not verified"}`,
      "",
      "OVERVIEW",
      medicine.everydayGuide?.overviewAndUsageParagraph || "Not verified",
      "",
      "INGREDIENTS",
      medicine.everydayGuide?.ingredientsExplainedParagraph || "Not verified",
      "",
      "IMPORTANT THINGS TO KNOW",
      ...(medicine.everydayGuide?.thingsCommonPeopleShouldKnow || []).map(
        (item) => `- ${item}`
      ),
      "",
      "WARNINGS",
      ...(medicine.warnings || []).map((item) => `- ${item}`),
      "",
      "This report was generated by AI and must be verified against the official leaflet.",
    ];

    const blob = new Blob([lines.join("\n")], {
      type: "text/plain;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${medicine.medicineName || "medicine"}-report.txt`;
    link.click();
    URL.revokeObjectURL(url);
    setNotice("Medicine report downloaded.");
  };

  if (!medicine.identified) {
    return (
      <main className="page">
        <div className="empty-state">
          <AlertTriangle size={40} aria-hidden="true" />
          <h2 className="empty-state-title">Medicine not identified</h2>
          <p>
            Please upload a clearer image showing the medicine name, strength
            and packaging details.
          </p>
          <button
            type="button"
            className="button button-primary back-to-scanner"
            onClick={() => navigate("/", { replace: true })}
          >
            <ArrowLeft size={17} aria-hidden="true" />
            Back to Medicine Scanner
          </button>
        </div>
      </main>
    );
  }

  const tabs = [
    ["overview", "Overview"],
    ["guide", "Patient Guide"],
    ["safety", "Safety"],
    ["summary", "Summary"],
  ];

  const thingsToKnow = medicine.everydayGuide?.thingsCommonPeopleShouldKnow || [];
  const storageInstructions = medicine.storage?.instructions || [];
  const warnings = medicine.warnings || [];

  return (
    <main className="page">
      <div className="page-inner page-inner-wide">

        {/* Breadcrumb */}
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <span>MediScan AI</span>
          <ChevronRight size={13} aria-hidden="true" />
          <span>Medicine Scanner</span>
          <ChevronRight size={13} aria-hidden="true" />
          <span className="breadcrumb-current">Medicine Details</span>
        </nav>

        {/* Page heading */}
        <div className="details-head">
          <div>
            <div className="details-title-row">
              <h1 className="details-title">{medicine.medicineName}</h1>
              <span className="badge badge-dark">AI Scan</span>
            </div>
            <p className="details-subtitle">
              Medicine identification report
            </p>
          </div>

          <div className="details-actions">
            <button
              type="button"
              className="button button-ghost back-to-scanner"
              onClick={() => navigate("/", { replace: true })}
            >
              <ArrowLeft size={17} aria-hidden="true" />
              Back to Scanner
            </button>
            <button
              type="button"
              className="button button-ghost"
              onClick={handleSave}
            >
              {saved ? (
                <BookmarkCheck size={17} aria-hidden="true" />
              ) : (
                <Bookmark size={17} aria-hidden="true" />
              )}
              {saved ? "Saved" : "Save Medicine"}
            </button>
            <button
              type="button"
              className="button button-primary"
              onClick={handleDownload}
            >
              <Download size={17} aria-hidden="true" />
              Download Report
            </button>
          </div>
        </div>

        {notice && (
          <div role="status" className="app-notice">
            {notice}
          </div>
        )}

        {/* Tabs */}
        <div className="tabs" role="tablist" aria-label="Medicine report sections">
          {tabs.map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              id={`tab-${id}`}
              aria-selected={activeTab === id}
              onClick={() => setActiveTab(id)}
              className={`tab${activeTab === id ? " is-active" : ""}`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Dashboard cards. The cards flow into balanced columns, so the
            page has no large empty areas. */}
        <div className="details-flow">

          {/* Summary tab */}
          {activeTab === "summary" && <MedicineSummary medicine={medicine} />}

          {/* Product image */}
          <div className="image-panel">
            {imageUrl ? (
              <img
                src={imageUrl}
                alt="Uploaded medicine packaging"
              />
            ) : (
              <div className="image-placeholder">
                <Package size={65} aria-hidden="true" />
                <p className="image-placeholder-title">
                  Medicine image preview
                </p>
                <p className="image-placeholder-hint">
                  Uploaded package image
                </p>
              </div>
            )}
          </div>

          <section className="card">
            <header className="card-head">
              <Camera size={17} className="card-icon" aria-hidden="true" />
              <h2 className="card-title">Scan Information</h2>
            </header>
            <InfoRow label="AI confidence" value={medicine.confidence} />
            <InfoRow
              label="Image quality"
              value={
                medicine.imageQuality?.retakeRecommended
                  ? "Retake recommended"
                  : "Acceptable"
              }
            />
            <InfoRow
              label="Manufacturer"
              value={medicine.manufacturer}
            />
          </section>

          <section className="card">
            <h3 className="card-title card-head">Extracted Text</h3>
            <div className="tag-list">
              {(medicine.extractedText || []).map((item, index) => (
                <span key={index} className="tag">
                  {item}
                </span>
              ))}
            </div>
          </section>

          {/* Hidden on the Summary tab, where the same facts appear. */}
          {activeTab !== "summary" && (
            <SectionCard title="Product Information" icon={Pill}>
              <InfoRow label="Brand" value={medicine.brandName} />
              <InfoRow label="Generic name" value={medicine.genericName} />
              <InfoRow label="Strength" value={medicine.strength} />
              <InfoRow label="Dosage form" value={medicine.dosageForm} />
              <InfoRow
                label="Package quantity"
                value={medicine.marketDetails?.packageQuantity}
              />
            </SectionCard>
          )}

          <SectionCard title="Uses & Indications" icon={Activity}>
            {medicine.uses?.length > 0 ? (
              <ul className="list-card-group">
                {medicine.uses.map((use, index) => (
                  <li key={index} className="list-card list-card-accent">
                    <CheckCircle size={18} aria-hidden="true" />
                    <span>{use}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="body-text">
                No verified uses are available for this medicine.
                Please consult a doctor or pharmacist.
              </p>
            )}

            <p className="muted-note">
              Confirm approved indications using the official medicine leaflet
              or a qualified healthcare professional.
            </p>
          </SectionCard>

          <SectionCard title="Active Ingredients" icon={Activity}>
            <div className="mini-card-group">
              {(medicine.activeIngredients || []).map((item, index) => (
                <div key={index} className="mini-card">
                  <div className="mini-card-head">
                    <h3 className="mini-card-title">{item.name}</h3>
                    <span className="tag">{item.strength}</span>
                  </div>
                  <p>{item.roleInPlainLanguage}</p>
                </div>
              ))}
            </div>
          </SectionCard>

          {/* Overview tab */}
          {activeTab === "overview" && (
            <SectionCard title="Medicine Overview" icon={Info}>
              <p className="body-text">
                {medicine.everydayGuide?.overviewAndUsageParagraph}
              </p>
              <div className="divider-block">
                <h3 className="sub-title">Ingredients explained</h3>
                <p className="body-text">
                  {medicine.everydayGuide?.ingredientsExplainedParagraph}
                </p>
              </div>
            </SectionCard>
          )}

          {activeTab === "overview" && (
            <SectionCard title="Purpose & Symptom Breakdown" icon={Activity}>
              <p className="body-text">
                {medicine.step6Purpose?.overallPurpose || "Purpose not verified."}
              </p>

              <div className="mini-card-group purpose-grid">
                {(medicine.step6Purpose?.symptomPoints || []).map(
                  (item, index) => (
                    <div key={index} className="mini-card">
                      <div className="mini-card-head">
                        <h3 className="mini-card-title">{item.symptom}</h3>

                        <span
                          className={`pill ${
                            item.appliesToThisMedicine ? "pill-ok" : "pill-warn"
                          }`}
                        >
                          {item.appliesToThisMedicine
                            ? "Applicable"
                            : "Not applicable"}
                        </span>
                      </div>

                      <p>{item.purposeExplanation}</p>
                    </div>
                  )
                )}
              </div>
            </SectionCard>
          )}

          {/* Patient guide tab */}
          {activeTab === "guide" && (
            <SectionCard title="Everyday Patient Guide" icon={Info}>
              <p className="body-text">
                {medicine.everydayGuide?.overviewAndUsageParagraph}
              </p>

              <div className="divider-block">
                <h3 className="sub-title">Ingredients explained</h3>
                <p className="body-text">
                  {medicine.everydayGuide?.ingredientsExplainedParagraph}
                </p>
              </div>
            </SectionCard>
          )}

          {activeTab === "guide" && (
            <SectionCard title="Important Things to Know" icon={CheckCircle}>
              {thingsToKnow.length > 0 ? (
                <ol className="step-list">
                  {thingsToKnow.map((item, index) => (
                    <li key={index} className="step-item">
                      <span className="step-number">{index + 1}</span>
                      <p>{item}</p>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="body-text">
                  No patient guidance is available for this medicine.
                </p>
              )}
            </SectionCard>
          )}

          {activeTab === "guide" && (
            <SectionCard title="How Long and Who Can Take It" icon={Clock}>
              <div className="sub-card">
                <div className="sub-card-head">
                  <ShieldCheck size={18} aria-hidden="true" />
                  <h3 className="sub-card-title">Age Suitability</h3>
                </div>
                <p className="body-text">
                  {medicine.ageSuitability || "Not verified"}
                </p>
              </div>

              <div className="sub-card-stack-spaced">
                <div className="sub-card">
                  <div className="sub-card-head">
                    <Clock size={18} aria-hidden="true" />
                    <h3 className="sub-card-title">Treatment Duration</h3>
                  </div>
                  <p className="body-text">
                    {medicine.duration || "Not verified"}
                  </p>
                </div>
              </div>
            </SectionCard>
          )}

          {activeTab === "guide" && (
            <SectionCard title="Storing Your Medicine" icon={Thermometer}>
              <div className="highlight-box">
                <p className="highlight-label">Storage temperature</p>
                <p className="highlight-value">
                  {medicine.storage?.temperature || "Not verified"}
                </p>
              </div>

              {storageInstructions.length > 0 ? (
                <ul className="info-list storage-list">
                  {storageInstructions.map((item, index) => (
                    <li key={index}>
                      <CheckCircle
                        size={16}
                        color="#047857"
                        aria-hidden="true"
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="body-text">
                  No verified storage instructions available.
                </p>
              )}
            </SectionCard>
          )}

          {/* Safety tab */}
          {activeTab === "safety" && (
            <SectionCard title="Safety Warnings" icon={ShieldCheck}>
              {warnings.length > 0 ? (
                <div className="warning-list">
                  {warnings.map((warning, index) => (
                    <div key={index} className="warning-item">
                      <AlertTriangle size={18} aria-hidden="true" />
                      <p>{warning}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="body-text">
                  No verified warnings available. Check the official medicine leaflet.
                </p>
              )}
            </SectionCard>
          )}

          <SectionCard title="Identification Status" icon={ShieldCheck}>
            <div className="status-banner">
              <CheckCircle size={20} aria-hidden="true" />
              <div>
                <p className="status-banner-title">Medicine identified</p>
                <p className="status-banner-text">
                  Confidence: {medicine.confidence}
                </p>
              </div>
            </div>
            <p className="muted-note">
              {medicine.identificationReason}
            </p>
          </SectionCard>

          <SectionCard title="Market Information" icon={Package}>
            <InfoRow
              label="Estimated price"
              value={
                medicine.marketDetails?.estimatedPrice == null
                  ? "Not verified"
                  : `${medicine.marketDetails.currency} ${medicine.marketDetails.estimatedPrice}`
              }
            />
            <InfoRow
              label="Availability"
              value={medicine.marketDetails?.marketAvailability}
            />
            <InfoRow
              label="Quantity"
              value={medicine.marketDetails?.packageQuantity}
            />
            <p className="muted-note">
              Market prices and availability require verification from a
              trusted source.
            </p>
          </SectionCard>

          {/* These two cards are hidden on the Patient Guide tab, where the
              same details already appear inside the guide sections. */}
          {activeTab !== "guide" && (
            <SectionCard title="Storage Information" icon={Thermometer}>
              <div className="highlight-box">
                <p className="highlight-label">Storage temperature</p>
                <p className="highlight-value">
                  {medicine.storage?.temperature || "Not verified"}
                </p>
              </div>

              <h3 className="sub-title storage-subtitle">
                Storage Instructions
              </h3>

              {storageInstructions.length > 0 ? (
                <ul className="info-list">
                  {storageInstructions.map((item, index) => (
                    <li key={index}>
                      <CheckCircle
                        size={16}
                        color="#047857"
                        aria-hidden="true"
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="body-text">
                  No verified storage instructions available.
                </p>
              )}
            </SectionCard>
          )}

          {activeTab !== "guide" && (
          <SectionCard title="Age Suitability & Duration" icon={Clock}>
            <div className="sub-card">
              <div className="sub-card-head">
                <ShieldCheck size={18} aria-hidden="true" />
                <h3 className="sub-card-title">Age Suitability</h3>
              </div>

              <p className="body-text">
                {medicine.ageSuitability || "Not verified"}
              </p>
            </div>

            <div className="sub-card-stack sub-card-stack-spaced">
              <div className="sub-card">
                <div className="sub-card-head">
                  <Clock size={18} aria-hidden="true" />
                  <h3 className="sub-card-title">Treatment Duration</h3>
                </div>

                <p className="body-text">
                  {medicine.duration || "Not verified"}
                </p>
              </div>
            </div>

            <div className="note-box">
              <p>
                <strong>Important:</strong> Age suitability and treatment
                duration must be confirmed by a qualified healthcare
                professional. Package quantity does not indicate how long
                a                 patient should take a medicine.
              </p>
            </div>
          </SectionCard>
          )}

          <SectionCard title="Medicine Suggestions" icon={Info}>
            {medicine.suggestions?.length > 0 ? (
              <div className="list-card-group">
                {medicine.suggestions.map((item, index) => (
                  <div
                    key={index}
                    className="list-card list-card-ok"
                  >
                    <CheckCircle size={18} aria-hidden="true" />
                    <p>{item}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="body-text">
                No suggestions available.
              </p>
            )}

            <div className="divider-block">
              <h3 className="sub-title">Medicine Tracking</h3>

              <p className="muted-note muted-note-tight">
                You can add this medicine to your personal tracking list
                and manage expiry or refill reminders.
              </p>

              <button
                type="button"
                onClick={() =>
                  alert("Medicine tracking will be available in a future update.")
                }
                className="button button-outline button-block reminder-button"
              >
                <Clock size={16} aria-hidden="true" />
                Set Medicine Reminder
              </button>
            </div>
          </SectionCard>

        </div>

        {/* Footer disclaimer */}
        <div className="notice">
          <AlertTriangle size={19} aria-hidden="true" />
          <p>
            <strong>Medical information notice:</strong> This AI-generated
            report is for medicine identification and general information
            only. It does not replace the package leaflet, a pharmacist,
            or a doctor's advice. Confirm medicine uses, dosage, age
            suitability, storage and treatment duration with reliable
            medical sources.
          </p>
        </div>

      </div>
    </main>
  );
}
