import { CheckCircle, FileText, Pill, ShieldCheck } from "lucide-react";

function Fact({ label, value }) {
  return (
    <div className="summary-fact">
      <dt className="summary-fact-label">{label}</dt>
      <dd className="summary-fact-value">{value || "Not verified"}</dd>
    </div>
  );
}

export default function MedicineSummary({ medicine }) {
  if (!medicine) {
    return null;
  }

  const overview =
    medicine.everydayGuide?.overviewAndUsageParagraph ||
    medicine.step6Purpose?.overallPurpose ||
    "A verified overview is not available for this medicine.";
  const ingredients =
    medicine.everydayGuide?.ingredientsExplainedParagraph ||
    "The active ingredients could not be verified from the available information.";
  const thingsToKnow =
    medicine.everydayGuide?.thingsCommonPeopleShouldKnow?.filter(Boolean) || [];

  return (
    <section className="card summary-card" aria-label="Medicine summary">
      <header className="summary-head">
        <FileText size={18} className="card-icon" aria-hidden="true" />
        <h2 className="summary-title">Summary</h2>
      </header>

      <div className="summary-section">
        <div className="summary-section-head">
          <Pill size={17} aria-hidden="true" />
          <h3>What this medicine is</h3>
        </div>
        <p className="summary-lead">{overview}</p>
      </div>

      <div className="summary-section">
        <div className="summary-section-head">
          <CheckCircle size={17} aria-hidden="true" />
          <h3>How its ingredients work</h3>
        </div>
        <p className="summary-lead">{ingredients}</p>
      </div>

      <dl className="summary-facts">
        <Fact label="Brand" value={medicine.brandName} />
        <Fact label="Generic name" value={medicine.genericName} />
        <Fact label="Strength" value={medicine.strength} />
        <Fact label="Dosage form" value={medicine.dosageForm} />
        <Fact
          label="Package quantity"
          value={medicine.marketDetails?.packageQuantity}
        />
        <Fact label="AI confidence" value={medicine.confidence} />
      </dl>

      <div className="summary-section summary-safety">
        <div className="summary-section-head">
          <ShieldCheck size={17} aria-hidden="true" />
          <h3>Important things to remember</h3>
        </div>
        {thingsToKnow.length > 0 ? (
          <ul className="summary-bullets">
            {thingsToKnow.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        ) : (
          <p className="summary-lead">
            Always check the original leaflet and ask a doctor or pharmacist
            before using this medicine.
          </p>
        )}
      </div>
    </section>
  );
}
