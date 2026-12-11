import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bookmark, Package, Trash2, ScanLine } from "lucide-react";

import {
  getSavedMedicines,
  removeSavedMedicine,
} from "../services/localMedicineStore";

export default function SavedMedicines() {
  const navigate = useNavigate();
  const [saved, setSaved] = useState(() => getSavedMedicines());

  const removeMedicine = (id) => {
    removeSavedMedicine(id);
    setSaved(getSavedMedicines());
  };

  const openMedicine = (medicine) => {
    navigate("/medicine-details", {
      state: {
        result: medicine,
      },
    });
  };

  return (
    <main className="page">
      <div className="page-inner page-inner-wide">
        <header className="library-header">
          <div>
            <p className="library-kicker">Personal medicine library</p>
            <h1 className="scanner-title">Saved Medicines</h1>
          </div>
          <button
            type="button"
            className="button button-primary"
            onClick={() => navigate("/")}
          >
            <ScanLine size={18} aria-hidden="true" />
            Scan another medicine
          </button>
        </header>

        {saved.length === 0 ? (
          <section className="card library-empty">
            <Bookmark size={38} aria-hidden="true" />
            <h2>No saved medicines yet</h2>
            <p>Open a medicine report and choose “Save Medicine”.</p>
          </section>
        ) : (
          <div className="saved-grid">
            {saved.map((item) => (
              <article key={item.id} className="card saved-card">
                <div className="saved-card-icon">
                  <Package size={24} aria-hidden="true" />
                </div>
                <div className="saved-card-body">
                  <h2>{item.medicine.medicineName || "Unknown medicine"}</h2>
                  <p>
                    {item.medicine.genericName || "Generic name not verified"}
                  </p>
                  <div className="saved-meta">
                    <span>{item.medicine.strength || "Strength not verified"}</span>
                    <span>
                      Saved {new Date(item.savedAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                <div className="saved-card-actions">
                  <button
                    type="button"
                    className="button button-outline"
                    onClick={() => openMedicine(item.medicine)}
                  >
                    View report
                  </button>
                  <button
                    type="button"
                    className="icon-button icon-button-danger"
                    aria-label={`Remove ${item.medicine.medicineName}`}
                    onClick={() => removeMedicine(item.id)}
                  >
                    <Trash2 size={17} aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
