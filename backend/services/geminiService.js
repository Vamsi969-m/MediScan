const {
  GoogleGenAI,
  Type,
  createPartFromUri
} = require("@google/genai");

const medicineScanSchema = {
  type: Type.OBJECT,
  properties: {
    identified: { type: Type.BOOLEAN },
    confidence: {
      type: Type.STRING,
      enum: ["high", "medium", "low", "none"]
    },
    medicineName: { type: Type.STRING },
    brandName: { type: Type.STRING },
    genericName: { type: Type.STRING },
    manufacturer: { type: Type.STRING },
    strength: { type: Type.STRING },
    dosageForm: { type: Type.STRING },
    activeIngredients: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          strength: { type: Type.STRING },
          roleInPlainLanguage: { type: Type.STRING }
        },
        required: ["name", "strength", "roleInPlainLanguage"]
      }
    },
    everydayGuide: {
      type: Type.OBJECT,
      properties: {
        overviewAndUsageParagraph: { type: Type.STRING },
        ingredientsExplainedParagraph: { type: Type.STRING },
        thingsCommonPeopleShouldKnow: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      },
      required: [
        "overviewAndUsageParagraph",
        "ingredientsExplainedParagraph",
        "thingsCommonPeopleShouldKnow"
      ]
    },
    step6Purpose: {
      type: Type.OBJECT,
      properties: {
        overallPurpose: { type: Type.STRING },
        symptomPoints: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              symptom: { type: Type.STRING },
              appliesToThisMedicine: { type: Type.BOOLEAN },
              purposeExplanation: { type: Type.STRING }
            },
            required: [
              "symptom",
              "appliesToThisMedicine",
              "purposeExplanation"
            ]
          }
        }
      },
      required: ["overallPurpose", "symptomPoints"]
    },
    extractedText: {
      type: Type.ARRAY,
      items: { type: Type.STRING }
    },
    unreadableOrMissing: {
      type: Type.ARRAY,
      items: { type: Type.STRING }
    },
    imageQuality: {
      type: Type.OBJECT,
      properties: {
        retakeRecommended: { type: Type.BOOLEAN },
        issues: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      },
      required: ["retakeRecommended", "issues"]
    },
    identificationReason: { type: Type.STRING },
    marketDetails: {
      type: Type.OBJECT,
      properties: {
        estimatedPrice: { type: Type.NUMBER, nullable: true },
        currency: { type: Type.STRING },
        packageQuantity: { type: Type.STRING },
        marketAvailability: { type: Type.STRING }
      },
      required: [
        "estimatedPrice",
        "currency",
        "packageQuantity",
        "marketAvailability"
      ]
    },
    uses: {
      type: Type.ARRAY,
      items: { type: Type.STRING }
    },
    ageSuitability: { type: Type.STRING },
    duration: { type: Type.STRING },
    storage: {
      type: Type.OBJECT,
      properties: {
        temperature: { type: Type.STRING },
        instructions: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      },
      required: ["temperature", "instructions"]
    },
    suggestions: {
      type: Type.ARRAY,
      items: { type: Type.STRING }
    },
    warnings: {
      type: Type.ARRAY,
      items: { type: Type.STRING }
    }
  },
  required: [
    "identified",
    "confidence",
    "medicineName",
    "brandName",
    "genericName",
    "manufacturer",
    "strength",
    "dosageForm",
    "activeIngredients",
    "everydayGuide",
    "step6Purpose",
    "extractedText",
    "unreadableOrMissing",
    "imageQuality",
    "identificationReason",
    "marketDetails",
    "uses",
    "ageSuitability",
    "duration",
    "storage",
    "suggestions",
    "warnings"
  ]
};

const analyzeMedicineImages = async (images) => {
  if (!images || images.length === 0) {
    throw new Error("No medicine images received.");
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured.");
  }

  const ai = new GoogleGenAI({ apiKey });
  const uploadedFiles = [];

  try {
    for (const image of images) {
      const uploadedFile = await ai.files.upload({
        file: new Blob([image.buffer], {
          type: image.mimetype
        }),
        config: {
          mimeType: image.mimetype,
          displayName: image.originalname
        }
      });

      uploadedFiles.push(uploadedFile);
    }

    const imageParts = uploadedFiles.map((file) =>
      createPartFromUri(file.uri, file.mimeType)
    );

    const prompt = `
You are MediScan AI, a careful pharmaceutical packaging and label reader built to help everyday people understand their medicines safely.

Examine every attached image together (such as front box, strip/blister, or ingredient panel).

Step 1 — Purpose & Symptom Breakdown (step6Purpose):
- overallPurpose: State clearly what the overall purpose of this medicine is based on the confirmed label or active ingredients (or state that the purpose cannot be verified if unidentified).
- symptomPoints: Provide 2 to 3 focused symptom/use points (such as "Headache", "Motions (Loose Stools)", and "Body Pain" when relevant to evaluating everyday symptoms). For each point:
  - Set appliesToThisMedicine=true ONLY if this medicine genuinely treats or addresses that symptom based on confirmed evidence; otherwise set appliesToThisMedicine=false.
  - Write purposeExplanation in plain language explaining either how it helps with that symptom or clearly noting that this medicine is not meant for that symptom (do not claim it treats symptoms it does not treat).

Step 2 — Read visible evidence:
- Transcribe clearly readable text into extractedText (brand, strength, active ingredients, batch/expiry cues if visible).
- List any blurred, glare-covered, cropped, or missing label areas in unreadableOrMissing.
- Assess photo clarity in imageQuality (set retakeRecommended=true if key text like medicine name, strength, or active ingredients is too blurry or cut off).

Step 3 — Identify structured product details:
- Populate medicineName, brandName, genericName, manufacturer, strength, dosageForm, and activeIngredients (including each ingredient's name, strength, and roleInPlainLanguage) only from visible evidence or well-established facts directly tied to the confirmed product.
- Use "Not verified" for unknown string fields and null for estimatedPrice when not clearly visible or verified.

Step 4 — Write the Everyday Guide (everydayGuide) in simple, friendly language for common people:
- overviewAndUsageParagraph: Write 1 clear, easy-to-read paragraph explaining what this product is, what common symptoms or conditions it helps with, and how it generally works. Avoid heavy medical jargon.
- ingredientsExplainedParagraph: Write 1 clear paragraph explaining the active ingredients listed on the pack, what each ingredient does, and why they are combined (if it is a combination medicine). If ingredients are not readable, state that clearly instead of guessing.
- thingsCommonPeopleShouldKnow: Provide 4 to 6 practical, everyday safety points an ordinary patient should know—such as checking expiry dates, avoiding taking two medicines with the same active ingredient (risk of accidental overdose), possible drowsiness or stomach upset, food/alcohol precautions if relevant to the confirmed ingredient, keeping out of children's reach, and confirming exact dosage with a doctor or pharmacist.

Rules:
1. Never invent or guess patient-specific dosage, treatment duration, or age suitability.
2. Distinguish medicine packaging from non-medicine items.
3. If the product cannot be identified, set identified=false, confidence="none", explain why in identificationReason, and explain in everydayGuide and step6Purpose that the label could not be verified safely.
`;

    const response = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
      contents: [
        ...imageParts,
        { text: prompt }
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: medicineScanSchema,
        temperature: 0.1
      }
    });

    if (!response.text) {
      throw new Error("Gemini returned an empty response.");
    }

    return JSON.parse(response.text);
  } finally {
    for (const file of uploadedFiles) {
      try {
        await ai.files.delete({ name: file.name });
      } catch (error) {
        console.error("Gemini file cleanup failed:", error.message);
      }
    }
  }
};

module.exports = { analyzeMedicineImages };