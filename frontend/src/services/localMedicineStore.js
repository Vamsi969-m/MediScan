const STORAGE_KEY = "mediscan-saved-medicines";
const HISTORY_KEY = "mediscan-history";

function read(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function write(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function getMedicineId(medicine) {
  return [
    medicine?.medicineName,
    medicine?.brandName,
    medicine?.genericName,
    medicine?.strength,
  ].filter(Boolean).join("|");
}

export function getSavedMedicines() {
  return read(STORAGE_KEY);
}

export function isMedicineSaved(medicine) {
  const id = getMedicineId(medicine);
  return getSavedMedicines().some((item) => getMedicineId(item.medicine) === id);
}

export function saveMedicine(medicine) {
  const saved = getSavedMedicines();
  const id = getMedicineId(medicine);

  if (saved.some((item) => getMedicineId(item.medicine) === id)) {
    return false;
  }

  write(STORAGE_KEY, [
    {
      id,
      savedAt: new Date().toISOString(),
      medicine,
    },
    ...saved,
  ]);
  return true;
}

export function removeSavedMedicine(id) {
  write(STORAGE_KEY, getSavedMedicines().filter((item) => item.id !== id));
}

export function addMedicineToHistory(medicine) {
  const id = getMedicineId(medicine);
  const history = read(HISTORY_KEY).filter(
    (item) => getMedicineId(item.medicine) !== id
  );

  write(HISTORY_KEY, [
    {
      id,
      scannedAt: new Date().toISOString(),
      medicine,
    },
    ...history,
  ].slice(0, 10));
}

export function getMedicineHistory() {
  return read(HISTORY_KEY);
}
