
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  ImagePlus,
  X,
  ScanLine,
  LoaderCircle,
  ShieldCheck,
  Camera,
  BrainCircuit,
  Upload,
  FileSearch,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Pill,
  Microscope,
  LockKeyhole,
  Menu,
  HeartPulse,
  Info,
} from "lucide-react";

import { analyzeMedicine } from "../services/medicineService";

function MedicineScanner() {
  const navigate = useNavigate();
  const scannerRef = useRef(null);

  const [images, setImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [slowServer, setSlowServer] = useState(false);

  const previewUrls = useRef(new Set());

  useEffect(() => {
    const urls = previewUrls.current;

    return () => {
      urls.forEach((preview) => URL.revokeObjectURL(preview));
      urls.clear();
    };
  }, []);

  useEffect(() => {
    if (!loading) return undefined;

    const timer = window.setTimeout(() => {
      setSlowServer(true);
    }, 8000);

    return () => window.clearTimeout(timer);
  }, [loading]);

  const scrollToScanner = () => {
    scannerRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
    setMenuOpen(false);
  };

  const goHome = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setMenuOpen(false);
  };

  const processFiles = (selectedFiles) => {
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    const validFiles = [];
    const errors = [];
    const remainingSlots = 5 - images.length;

    for (const file of selectedFiles) {
      if (!allowedTypes.includes(file.type)) {
        errors.push(
          `${file.name}: only JPG, PNG and WEBP images are allowed.`
        );
        continue;
      }

      if (file.size > 8 * 1024 * 1024) {
        errors.push(`${file.name} exceeds the 8 MB limit.`);
        continue;
      }

      if (validFiles.length >= remainingSlots) {
        errors.push("You can upload a maximum of 5 images.");
        continue;
      }

      validFiles.push(file);
    }

    if (validFiles.length > 0) {
      const previews = validFiles.map((file) => {
        const preview = URL.createObjectURL(file);
        previewUrls.current.add(preview);
        return preview;
      });

      setImages((previous) => [...previous, ...validFiles]);
      setImagePreviews((previous) => [...previous, ...previews]);
    }

    setError(errors.join(" "));
  };

  const handleImageChange = (event) => {
    const selectedFiles = Array.from(event.currentTarget.files || []);
    event.currentTarget.value = "";
    processFiles(selectedFiles);
  };

  const removeImage = (index) => {
    const preview = imagePreviews[index];

    if (preview) {
      URL.revokeObjectURL(preview);
      previewUrls.current.delete(preview);
    }

    setImages((previous) => previous.filter((_, i) => i !== index));
    setImagePreviews((previous) =>
      previous.filter((_, i) => i !== index)
    );
  };

  const removeAllImages = () => {
    previewUrls.current.forEach((preview) =>
      URL.revokeObjectURL(preview)
    );

    previewUrls.current.clear();
    setImages([]);
    setImagePreviews([]);
    setError("");
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragging(false);

    if (!loading) {
      processFiles(Array.from(event.dataTransfer.files || []));
    }
  };

  const handleScan = async () => {
    if (images.length === 0) {
      setError("Please upload at least one medicine image.");
      return;
    }

    try {
      setLoading(true);
      setSlowServer(false);
      setError("");

      const response = await analyzeMedicine(images);
      const result = response?.data ?? response;

      if (!result || typeof result !== "object") {
        throw new Error(
          "The medicine service returned an invalid response."
        );
      }

      navigate("/medicine-details", {
        state: {
          result,
          imageUrl: URL.createObjectURL(images[0]),
        },
      });
    } catch (err) {
      setError(
        err.message || "Unable to scan the medicine. Please try again."
      );
    } finally {
      setLoading(false);
      setSlowServer(false);
    }
  };

  const features = [
    {
      icon: BrainCircuit,
      title: "AI-Powered Recognition",
      description:
        "Use AI image analysis to examine medicine packaging and identify visible medicine information.",
    },
    {
      icon: Camera,
      title: "Multiple Image Upload",
      description:
        "Upload up to five images from different angles to provide more visual information.",
    },
    {
      icon: FileSearch,
      title: "Detailed Information",
      description:
        "Understand the available medicine name, strength, ingredients and other extracted details.",
    },
    {
      icon: LockKeyhole,
      title: "Privacy Focused",
      description:
        "Images are processed for analysis without creating a permanent scan history in the database.",
    },
  ];

  const steps = [
    {
      number: "01",
      icon: Upload,
      title: "Upload an Image",
      description:
        "Take a photo or upload a clear image of your medicine packaging.",
    },
    {
      number: "02",
      icon: BrainCircuit,
      title: "AI Analysis",
      description:
        "Our AI service analyzes the uploaded images and extracts visible medicine information.",
    },
    {
      number: "03",
      icon: CheckCircle2,
      title: "View Results",
      description:
        "Review the identified medicine details and verify the information.",
    },
  ];

  return (
    <div className="mediscan-home">

      {/* ================= HEADER ================= */}

      <header className="main-navbar">
        <div className="navbar-container">

          <button className="navbar-brand" onClick={goHome}>
            <span className="navbar-logo">
              <ScanLine size={25} />
            </span>

            <span>
              MediScan<span className="brand-highlight"> AI</span>
              <small>SMART MEDICINE IDENTIFICATION</small>
            </span>
          </button>

          <nav className={`navbar-links ${menuOpen ? "menu-open" : ""}`}>
            <button onClick={goHome}>Home</button>
            <button onClick={scrollToScanner}>Medicine Scanner</button>
            <a href="#how-it-works" onClick={() => setMenuOpen(false)}>
              How It Works
            </a>
            <a href="#features" onClick={() => setMenuOpen(false)}>
              Features
            </a>
          </nav>

          <button
            className="navbar-cta"
            onClick={scrollToScanner}
          >
            <ScanLine size={17} />
            Start Scanning
          </button>

          <button
            className="mobile-menu-btn"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X /> : <Menu />}
          </button>

        </div>
      </header>

      <main>

        {/* ================= HERO SECTION ================= */}

        <section className="hero-section">
          <div className="hero-container">

            <div className="hero-content">

              <div className="hero-badge">
                <Sparkles size={15} />
                AI-POWERED MEDICINE IDENTIFICATION
              </div>

              <h1>
                Understand Your
                <span> Medicines Better</span>
                With AI
              </h1>

              <p className="hero-description">
                Welcome to MediScan AI, an intelligent medicine
                identification platform. Upload a medicine package
                image and let AI analyze its visible information
                to help you understand what you are looking at.
              </p>

              <div className="hero-actions">
                <button
                  className="hero-primary-btn"
                  onClick={scrollToScanner}
                >
                  <ScanLine size={19} />
                  Identify Medicine
                  <ArrowRight size={18} />
                </button>

                <a href="#how-it-works" className="hero-secondary-btn">
                  Explore How It Works
                </a>
              </div>

              <div className="hero-trust">
                <span>
                  <ShieldCheck size={18} />
                  Privacy Focused
                </span>

                <span>
                  <BrainCircuit size={18} />
                  AI-Powered Analysis
                </span>

                <span>
                  <Camera size={18} />
                  Easy Image Upload
                </span>
              </div>

            </div>

            <div className="hero-visual">
              <div className="hero-image-card">

                <div className="hero-image-top">
                  <span className="hero-status-dot"></span>
                  AI MEDICINE SCANNER
                  <Sparkles size={17} />
                </div>

                <div className="hero-medicine-icon">
                  <Pill size={85} strokeWidth={1.2} />
                </div>

                <div className="hero-scan-line"></div>

                <div className="hero-image-bottom">
                  <div>
                    <strong>Smart Recognition</strong>
                    <p>AI-assisted image analysis</p>
                  </div>
                  <span className="hero-check">
                    <CheckCircle2 size={22} />
                  </span>
                </div>

              </div>

              <div className="floating-card floating-card-top">
                <BrainCircuit size={22} />
                <span>
                  <strong>AI Analysis</strong>
                  <small>Image processing</small>
                </span>
              </div>

              <div className="floating-card floating-card-bottom">
                <ShieldCheck size={22} />
                <span>
                  <strong>Privacy First</strong>
                  <small>Temporary processing</small>
                </span>
              </div>

            </div>

          </div>
        </section>

        {/* ================= INTRO STRIP ================= */}

        <section className="intro-strip">
          <div className="intro-strip-container">

            <div>
              <BrainCircuit size={25} />
              <span>
                <strong>Intelligent Analysis</strong>
                <small>AI-assisted image recognition</small>
              </span>
            </div>

            <div>
              <Camera size={25} />
              <span>
                <strong>Simple Upload</strong>
                <small>Upload up to 5 images</small>
              </span>
            </div>

            <div>
              <ShieldCheck size={25} />
              <span>
                <strong>Privacy Focused</strong>
                <small>No permanent database history</small>
              </span>
            </div>

          </div>
        </section>

        {/* ================= ABOUT SECTION ================= */}

        <section className="about-section">
          <div className="section-container about-container">

            <div className="about-visual">
              <div className="about-icon-card">
                <Microscope size={75} strokeWidth={1.2} />
                <div className="about-floating-icon">
                  <Sparkles size={23} />
                </div>
              </div>
            </div>

            <div className="about-content">

              <span className="section-label">ABOUT MEDISCAN AI</span>

              <h2>
                Making Medicine Information
                <span> Easier to Understand</span>
              </h2>

              <p>
                MediScan AI is an AI-powered medicine identification
                platform designed to help users explore information
                visible on medicine packaging.
              </p>

              <p>
                Instead of manually searching for every medicine,
                users can upload packaging images and receive
                AI-generated identification results.
              </p>

              <ul className="about-list">
                <li>
                  <CheckCircle2 size={19} />
                  Easy-to-use medicine image scanner
                </li>
                <li>
                  <CheckCircle2 size={19} />
                  AI-assisted image understanding
                </li>
                <li>
                  <CheckCircle2 size={19} />
                  Clear and organized identification results
                </li>
              </ul>

              <button
                className="about-btn"
                onClick={scrollToScanner}
              >
                Try MediScan AI <ArrowRight size={17} />
              </button>

            </div>

          </div>
        </section>

        {/* ================= HOW IT WORKS ================= */}

        <section className="how-section" id="how-it-works">
          <div className="section-container">

            <div className="section-heading">
              <span className="section-label">SIMPLE PROCESS</span>
              <h2>How Does MediScan AI Work?</h2>
              <p>
                Identify medicine packaging through three simple steps.
              </p>
            </div>

            <div className="steps-grid">
              {steps.map((step) => {
                const Icon = step.icon;

                return (
                  <article className="step-card" key={step.number}>
                    <span className="step-number">{step.number}</span>

                    <div className="step-icon">
                      <Icon size={30} />
                    </div>

                    <h3>{step.title}</h3>
                    <p>{step.description}</p>
                  </article>
                );
              })}
            </div>

          </div>
        </section>

        {/* ================= FEATURES ================= */}

        <section className="features-section" id="features">
          <div className="section-container">

            <div className="section-heading">
              <span className="section-label">OUR FEATURES</span>
              <h2>Why Use MediScan AI?</h2>
              <p>
                Explore the tools that make medicine identification
                more convenient.
              </p>
            </div>

            <div className="features-grid">
              {features.map((feature, index) => {
                const Icon = feature.icon;

                return (
                  <article className="feature-card" key={index}>
                    <div className="feature-icon">
                      <Icon size={29} />
                    </div>

                    <h3>{feature.title}</h3>
                    <p>{feature.description}</p>
                  </article>
                );
              })}
            </div>

          </div>
        </section>

        {/* ================= MEDICINE SCANNER ================= */}

        <section
          className="scanner-section"
          id="medicine-scanner"
          ref={scannerRef}
        >
          <div className="section-container">

            <div className="section-heading">
              <span className="section-label">TRY OUR AI TOOL</span>
              <h2>Identify Your Medicine</h2>
              <p>
                Upload a clear medicine packaging image to begin
                AI-powered identification.
              </p>
            </div>

            <div className="scanner-content">

              <aside className="tips-panel">
                <h3 className="tips-title">
                  <Info size={19} />
                  Tips for Accurate Identification
                </h3>

                <ul className="tips-list">
                  <li>Capture the complete medicine package.</li>
                  <li>Keep the medicine name and strength readable.</li>
                  <li>Avoid flash glare and blurry photographs.</li>
                  <li>Include the ingredient label when available.</li>
                  <li>Upload different angles of the same medicine.</li>
                </ul>
              </aside>

              <section className="card upload-card">

                <div className="card-head card-head-stacked">
                  <h2 className="upload-title">
                    <ImagePlus size={23} />
                    Upload Medicine Images
                  </h2>

                  <p className="upload-hint">
                    Upload up to 5 images of the same medicine
                    from different angles.
                  </p>
                </div>

                <div className="upload-actions">

                  <label
                    htmlFor="medicine-image-upload"
                    className={`upload-dropzone ${
                      dragging ? "is-dragging" : ""
                    }`}
                    onDragEnter={(event) => {
                      event.preventDefault();
                      setDragging(true);
                    }}
                    onDragOver={(event) => event.preventDefault()}
                    onDragLeave={(event) => {
                      if (
                        !event.currentTarget.contains(event.relatedTarget)
                      ) {
                        setDragging(false);
                      }
                    }}
                    onDrop={handleDrop}
                  >
                    <input
                      id="medicine-image-upload"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      multiple
                      onChange={handleImageChange}
                      className="visually-hidden"
                      disabled={loading}
                    />

                    <ImagePlus
                      size={42}
                      className="upload-icon"
                      aria-hidden="true"
                    />

                    <span className="upload-label">
                      Click to upload medicine images
                    </span>

                    <span className="upload-help">
                      JPG, PNG or WEBP · Maximum 5 images · 8 MB each
                    </span>
                  </label>

                  <label className="button button-outline upload-camera">
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      capture="environment"
                      onChange={handleImageChange}
                      className="visually-hidden"
                      disabled={loading}
                    />

                    <Camera size={19} />
                    Take Photo Using Camera
                  </label>

                </div>

                {images.length > 0 && (
                  <div className="preview-section">

                    <div className="preview-head">
                      <h3 className="preview-title">
                        Selected Images ({images.length}/5)
                      </h3>

                      <button
                        type="button"
                        onClick={removeAllImages}
                        disabled={loading}
                        className="link-button"
                      >
                        Remove all
                      </button>
                    </div>

                    <div className="preview-grid">
                      {images.map((image, index) => (
                        <div
                          key={`${image.name}-${index}`}
                          className="preview-card"
                        >
                          <img
                            src={imagePreviews[index]}
                            alt={image.name}
                            className="preview-image"
                          />

                          <button
                            type="button"
                            onClick={() => removeImage(index)}
                            disabled={loading}
                            aria-label={`Remove ${image.name}`}
                            className="preview-remove"
                          >
                            <X size={15} />
                          </button>

                          <p className="preview-name">{image.name}</p>
                        </div>
                      ))}
                    </div>

                  </div>
                )}

                {error && (
                  <div role="alert" className="alert alert-error">
                    {error}
                  </div>
                )}

                {loading && (
                  <div
                    className="medicine-loading"
                    role="status"
                    aria-live="polite"
                    aria-label="Analyzing medicine image"
                  >
                    <div className="medicine-loading-head">
                      <div className="medicine-loading-symbols" aria-hidden="true">
                        <span className="medicine-symbol medicine-symbol-one">
                          <Pill size={18} />
                        </span>
                        <span className="medicine-symbol medicine-symbol-two">
                          <Microscope size={18} />
                        </span>
                        <span className="medicine-symbol medicine-symbol-three">
                          <HeartPulse size={18} />
                        </span>
                      </div>
                      <div>
                        <strong>Analyzing medicine</strong>
                        <p>
                          {slowServer
                            ? "The server is responding slowly. Please keep this page open."
                            : "Reading the package and matching visible medicine details..."}
                        </p>
                      </div>
                    </div>
                    <div
                      className="medicine-progress"
                      role="progressbar"
                      aria-label="Medicine analysis in progress"
                      aria-valuetext="Analysis in progress"
                    >
                      <span />
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleScan}
                  disabled={loading || images.length === 0}
                  aria-busy={loading}
                  className="button button-primary button-block scan-button"
                >
                  {loading ? (
                    <>
                      <LoaderCircle className="spinner" size={20} />
                      Analyzing Medicine...
                    </>
                  ) : (
                    <>
                      <ScanLine size={20} />
                      Identify Medicine
                    </>
                  )}
                </button>

                <p className="privacy-note">
                  <ShieldCheck size={17} />
                  Your images are processed by the AI service.
                  The temporary Gemini file is deleted by the
                  backend after analysis.
                </p>

              </section>
            </div>

          </div>
        </section>

        {/* ================= SAFETY SECTION ================= */}

        <section className="safety-section">
          <div className="section-container safety-container">

            <div className="safety-icon">
              <HeartPulse size={34} />
            </div>

            <div>
              <h2>Important Medicine Safety Information</h2>
              <p>
                MediScan AI provides AI-generated identification
                information for educational purposes. Image
                recognition can be inaccurate or incomplete.
                Always verify medicine details with the original
                packaging, a pharmacist, or a qualified healthcare
                professional. Never use AI identification alone
                to decide what medicine to take or how much to take.
              </p>
            </div>

          </div>
        </section>

      </main>

      {/* ================= FOOTER ================= */}

      

    </div>
  );
}

export default MedicineScanner;
