const STORAGE_KEY = "germany-tax-helper-state-v2";
const DB_NAME = "germany-tax-helper-db";
const DB_VERSION = 1;
const FILE_STORE = "documentFiles";

const taxYearSelect = document.querySelector("#tax-year");
const intakeForm = document.querySelector("#intake-form");
const formsList = document.querySelector("#forms-list");
const prefillList = document.querySelector("#prefill-list");
const documentList = document.querySelector("#document-list");
const exportButton = document.querySelector("#export-btn");
const resetButton = document.querySelector("#reset-btn");
const template = document.querySelector("#document-card-template");
const actionPlanList = document.querySelector("#action-plan-list");
const profileSummary = document.querySelector("#profile-summary");
const documentFilter = document.querySelector("#document-filter");
const documentSearch = document.querySelector("#document-search");
const estimatedRefund = document.querySelector("#estimated-refund");
const estimatedRefundNote = document.querySelector("#estimated-refund-note");
const officialDataSummary = document.querySelector("#official-data-summary");
const allStateFields = document.querySelectorAll("[name]");
const smartCheckList = document.querySelector("#smart-check-list");
const bescheidSummary = document.querySelector("#bescheid-summary");
const carryForwardSummary = document.querySelector("#carry-forward-summary");
const elsterWizard = document.querySelector("#elster-wizard");
const elsterSelfGuide = document.querySelector("#elster-self-guide");
const backupButton = document.querySelector("#backup-btn");
const advisorExportButton = document.querySelector("#advisor-export-btn");
const snapshotButton = document.querySelector("#snapshot-btn");
const importFileInput = document.querySelector("#import-file");
const googleDriveConnectButton = document.querySelector("#google-drive-connect-btn");
const googleDriveStatus = document.querySelector("#google-drive-status");
const prevStepButton = document.querySelector("#prev-step-btn");
const nextStepButton = document.querySelector("#next-step-btn");
const wizardStepLabel = document.querySelector("#wizard-step-label");
const wizardProgressCopy = document.querySelector("#wizard-progress-copy");
const wizardPanels = Array.from(document.querySelectorAll("[data-wizard-step]"));
const wizardStepButtons = Array.from(document.querySelectorAll("[data-step-target]"));
const pdfDiagnosticsInput = document.querySelector("#pdf-diagnostics-input");
const pdfDiagnosticsClearButton = document.querySelector("#pdf-diagnostics-clear");
const pdfDiagnosticsSummary = document.querySelector("#pdf-diagnostics-summary");
const pdfDiagnosticsText = document.querySelector("#pdf-diagnostics-text");
const IS_TEST_MODE = globalThis.__TAX_HELPER_TEST_MODE__ === true;

const WIZARD_STEPS = [
  { label: "Dashboard", description: "Set up estimates, imports, and carry-forward tools." },
  { label: "Household", description: "Enter the people, income flags, and tax situation." },
  { label: "Return Map", description: "Review forms, pre-fill hints, and next actions." },
  { label: "Documents", description: "Add specific uploads or direct-entry details." },
  { label: "Review", description: "Read guidance, research notes, and final filing help." },
];

const PDFJS_VERSION = "5.6.205";
const PDFJS_MODULE_URL = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${PDFJS_VERSION}/build/pdf.mjs`;
const PDFJS_WORKER_URL = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${PDFJS_VERSION}/build/pdf.worker.mjs`;

const sourceLinks = [
  "https://www.elster.de/eportal/helpGlobal?themaGlobal=help_est_ufa_10_2025",
  "https://www.elster.de/eportal/helpGlobal?themaGlobal=help_registrierung",
  "https://www.elster.de/eportal/infoseite/belegabruf_%28privatpersonen%29",
  "https://www.elster.de/eportal/helpGlobal?themaGlobal=help_meine_belege",
  "https://www.elster.de/eportal/helpGlobal?locale=en_US&themaGlobal=help_bescheiddaten",
  "https://www.elster.de/eportal/infoseite/bereitstellungstermine?locale=de_DE",
  "https://www.gesetze-im-internet.de/ao_1977/__149.html",
];

const formsCatalog = [
  {
    id: "est1a",
    label: "Hauptvordruck ESt 1 A",
    description:
      "Core personal data, filing type, bank details, and replacement-benefit overview.",
    when: () => true,
  },
  {
    id: "n",
    label: "Anlage N",
    description:
      "Employment income, commuting, work equipment, travel, training, and home-office related employee deductions.",
    when: (state) => state.employmentIncome,
  },
  {
    id: "kind",
    label: "Anlage Kind",
    description: "Children, childcare, school-related items, and child allowances.",
    when: (state) => state.hasChildren,
  },
  {
    id: "vorsorge",
    label: "Anlage Vorsorgeaufwand",
    description: "Insurance contributions and pension-related expenses.",
    when: (state) => state.insuranceExtra || state.hasChildren,
  },
  {
    id: "sonderausgaben",
    label: "Anlage Sonderausgaben",
    description: "Donations, church tax, education costs, and selected personal deductions.",
    when: (state) => state.donations || state.educationCosts,
  },
  {
    id: "haushalt",
    label: "Anlage Haushaltsnahe Aufwendungen",
    description: "Household help, domestic services, and craftsman invoices.",
    when: (state) => state.householdServices,
  },
  {
    id: "aussergewoehnlich",
    label: "Anlage Außergewöhnliche Belastungen",
    description: "Medical, disability, care, and other unusual hardship costs.",
    when: (state) => state.extraordinaryBurden,
  },
  {
    id: "kap",
    label: "Anlage KAP",
    description: "Capital income, tax withheld, and optional favorable tax review.",
    when: (state) => state.capitalIncome,
  },
  {
    id: "r",
    label: "Anlage R",
    description: "German pension and retirement income.",
    when: (state) => state.pensionIncome,
  },
  {
    id: "v",
    label: "Anlage V",
    description: "Rental income and related property expenses.",
    when: (state) => state.rentalIncome,
  },
  {
    id: "s",
    label: "Anlage S",
    description: "Freelance or self-employment income.",
    when: (state) => state.selfEmployment,
  },
  {
    id: "aus",
    label: "Anlage AUS / WA-ESt / N-AUS",
    description:
      "Foreign income, residence connections abroad, or foreign employment specifics.",
    when: (state) => state.foreignConnection,
  },
];

const prefillSources = [
  {
    label: "Employer wage tax certificate",
    description: "ELSTER can often provide transmitted Lohnsteuerbescheinigung data.",
    when: (state) => state.employmentIncome,
  },
  {
    label: "Replacement benefits",
    description:
      "Benefits like Arbeitslosengeld, Krankengeld, or Elterngeld may be available via certificate retrieval.",
    when: (state) => state.replacementBenefits,
  },
  {
    label: "Health and long-term care insurance",
    description:
      "Insurance contributions can often be retrieved from transmitted certificates.",
    when: () => true,
  },
  {
    label: "Pension communications",
    description: "Rentenbezugsmitteilungen may already be available for pension recipients.",
    when: (state) => state.pensionIncome,
  },
  {
    label: "Riester or other pension data",
    description: "Some pension-related certificates can be pre-filled if providers transmitted them.",
    when: (state) => state.insuranceExtra,
  },
  {
    label: "Capital income with Freistellungsauftrag",
    description:
      "Some bank-reported capital data may be available through ELSTER's pre-filled return service.",
    when: (state) => state.capitalIncome,
  },
];

const documentCatalog = [
  {
    id: "id-details",
    label: "Identity and tax account basics",
    category: "Core",
    priority: "High",
    description: "Tax ID, current address, IBAN, and latest Steuerbescheid or known Steuernummer.",
    forms: ["Hauptvordruck ESt 1 A"],
    ask: "Please upload or note your tax ID, IBAN, and your latest notice from the Finanzamt.",
    manualFields: [
      { key: "taxId", label: "Tax ID", type: "text", placeholder: "11-digit tax ID" },
      { key: "iban", label: "IBAN", type: "text", placeholder: "DE..." },
      { key: "steuerNumber", label: "Steuernummer", type: "text", placeholder: "Optional" },
    ],
    prefill: false,
    when: () => true,
  },
  {
    id: "wage-tax",
    label: "Lohnsteuerbescheinigung",
    category: "Income",
    priority: "High",
    description: "Upload wage tax certificates from each employer for the selected year.",
    forms: ["Anlage N"],
    ask: "Please upload the annual wage tax certificate for every employer you had this year.",
    uploadRequirements: [
      { key: "wage_tax_certificate", label: "Annual wage tax certificate", required: true },
    ],
    prefill: true,
    when: (state) => state.employmentIncome,
  },
  {
    id: "benefits",
    label: "Replacement benefit notices",
    category: "Income",
    priority: "High",
    description: "Notices for Krankengeld, Elterngeld, Arbeitslosengeld, or similar benefits.",
    forms: ["Hauptvordruck ESt 1 A", "Anlage N"],
    ask: "Please upload each benefit notice so the app can track the amount and period covered.",
    uploadRequirements: [
      { key: "benefit_notice", label: "Benefit notice", required: true },
    ],
    manualFields: [
      { key: "benefitType", label: "Benefit type", type: "text", placeholder: "Elterngeld, Krankengeld..." },
      { key: "benefitAmount", label: "Total amount (EUR)", type: "number", placeholder: "0" },
    ],
    prefill: true,
    when: (state) => state.replacementBenefits,
  },
  {
    id: "commuting",
    label: "Commuting and travel evidence",
    category: "Employee deductions",
    priority: "Medium",
    description: "Workplace address, workdays, public transport tickets, or mileage records.",
    forms: ["Anlage N"],
    ask: "Please upload tickets, mileage logs, or note your home-to-work distance and workdays.",
    uploadRequirements: [
      { key: "travel_evidence", label: "Commuting ticket or mileage log", required: true },
    ],
    manualFields: [
      { key: "distanceKm", label: "One-way distance (km)", type: "number", placeholder: "15" },
      { key: "workdays", label: "Workdays", type: "number", placeholder: "220" },
    ],
    prefill: false,
    when: (state) => state.commutingCosts,
  },
  {
    id: "home-office",
    label: "Home office support",
    category: "Employee deductions",
    priority: "Medium",
    description: "Work-from-home day count, room-use notes, and major work-equipment receipts.",
    forms: ["Anlage N"],
    ask: "Please upload work-equipment receipts and note your work-from-home days for the year.",
    uploadRequirements: [
      { key: "equipment_receipts", label: "Work equipment receipts", required: true },
      { key: "home_office_support", label: "Home office support note or evidence", required: false },
    ],
    manualFields: [
      { key: "homeOfficeDays", label: "Home office days", type: "number", placeholder: "120" },
      { key: "workEquipmentAmount", label: "Work equipment total (EUR)", type: "number", placeholder: "0" },
    ],
    prefill: false,
    when: (state) => state.homeOffice,
  },
  {
    id: "education",
    label: "Training or education receipts",
    category: "Deductions",
    priority: "Medium",
    description: "Invoices for tuition, courses, books, exams, and job-related upskilling.",
    forms: ["Anlage N", "Anlage Sonderausgaben"],
    ask: "Please upload invoices or receipts for study, exams, books, and professional training.",
    uploadRequirements: [
      { key: "course_invoices", label: "Course or tuition invoices", required: true },
      { key: "education_receipts", label: "Books, exams, or training receipts", required: false },
    ],
    prefill: false,
    when: (state) => state.educationCosts,
  },
  {
    id: "insurance",
    label: "Insurance and pension certificates",
    category: "Deductions",
    priority: "Medium",
    description: "Private policies, pension certificates, or items you expect not to be fully pre-filled.",
    forms: ["Anlage Vorsorgeaufwand"],
    ask: "Please upload any private insurance or pension certificates that may not be in ELSTER yet.",
    uploadRequirements: [
      { key: "insurance_certificate", label: "Insurance or pension certificate", required: true },
    ],
    prefill: true,
    when: (state) => state.insuranceExtra,
  },
  {
    id: "donations",
    label: "Donation receipts and church tax evidence",
    category: "Deductions",
    priority: "Low",
    description: "Donation confirmations, annual giving statements, and church-tax amounts if relevant.",
    forms: ["Anlage Sonderausgaben"],
    ask: "Please upload donation confirmations and any related annual statements.",
    uploadRequirements: [
      { key: "donation_receipt", label: "Donation receipt", required: true },
      { key: "church_tax_statement", label: "Church tax statement", required: false },
    ],
    manualFields: [
      { key: "donationAmount", label: "Donation total (EUR)", type: "number", placeholder: "0" },
      { key: "churchTaxAmount", label: "Church tax (EUR)", type: "number", placeholder: "0" },
    ],
    prefill: false,
    when: (state) => state.donations,
  },
  {
    id: "household",
    label: "Household services and craftsman invoices",
    category: "Home",
    priority: "Medium",
    description:
      "Invoices and proof of bank payment for domestic help, repairs, or handwerker services.",
    forms: ["Anlage Haushaltsnahe Aufwendungen"],
    ask: "Please upload the invoice and payment proof for each household or craftsman service.",
    uploadRequirements: [
      { key: "service_invoice", label: "Service invoice", required: true },
      { key: "payment_proof", label: "Bank payment proof", required: true },
    ],
    manualFields: [
      { key: "serviceType", label: "Service type", type: "text", placeholder: "Cleaning, repair..." },
      { key: "serviceAmount", label: "Total paid (EUR)", type: "number", placeholder: "0" },
    ],
    prefill: false,
    when: (state) => state.householdServices,
  },
  {
    id: "medical",
    label: "Medical and extraordinary burden documents",
    category: "Special cases",
    priority: "Medium",
    description:
      "Medical bills, prescriptions, disability certificates, care-cost evidence, and reimbursement details.",
    forms: ["Anlage Außergewöhnliche Belastungen"],
    ask: "Please upload medical bills and note any reimbursements from insurers or employers.",
    uploadRequirements: [
      { key: "medical_bills", label: "Medical bills or prescriptions", required: true },
      { key: "reimbursement_proof", label: "Reimbursement or insurer statement", required: false },
    ],
    prefill: false,
    when: (state) => state.extraordinaryBurden,
  },
  {
    id: "children",
    label: "Children and childcare documents",
    category: "Family",
    priority: "High",
    description: "Childcare invoices, school confirmations, and insurance details for children if needed.",
    forms: ["Anlage Kind"],
    ask: "Please upload childcare invoices, daycare contracts, and any school or child-benefit related records.",
    uploadRequirements: [
      { key: "childcare_invoice", label: "Childcare invoice", required: true },
      { key: "daycare_contract", label: "Daycare or childcare contract", required: false },
      { key: "school_or_benefit_record", label: "School or child-benefit record", required: false },
    ],
    manualFields: [
      { key: "childNames", label: "Child name(s)", type: "text", placeholder: "One or more names" },
      { key: "childcarePaid", label: "Childcare paid (EUR)", type: "number", placeholder: "0" },
    ],
    prefill: false,
    when: (state) => state.hasChildren,
  },
  {
    id: "capital",
    label: "Annual tax statements from banks or brokers",
    category: "Investment",
    priority: "High",
    description:
      "Jahressteuerbescheinigungen, foreign brokerage statements, and capital gain records.",
    forms: ["Anlage KAP"],
    ask: "Please upload annual tax statements from every bank or broker that matters for the return.",
    uploadRequirements: [
      { key: "bank_tax_statement", label: "Annual bank or broker tax statement", required: true },
    ],
    prefill: true,
    when: (state) => state.capitalIncome,
  },
  {
    id: "rental",
    label: "Rental income package",
    category: "Property",
    priority: "High",
    description:
      "Rental contracts, rent statements, property expenses, loan interest, and maintenance invoices.",
    forms: ["Anlage V"],
    ask: "Please upload the rental contract plus rent, interest, and repair records for the year.",
    uploadRequirements: [
      { key: "rental_contract", label: "Rental contract", required: true },
      { key: "rent_statement", label: "Rent statement or rental income summary", required: true },
      { key: "loan_interest", label: "Loan interest statement", required: false },
      { key: "maintenance_invoices", label: "Maintenance or repair invoices", required: false },
    ],
    prefill: false,
    when: (state) => state.rentalIncome,
  },
  {
    id: "self-employment",
    label: "Freelance income and expense records",
    category: "Business",
    priority: "High",
    description: "Income statements, invoices, expense receipts, and bookkeeping exports.",
    forms: ["Anlage S"],
    ask: "Please upload your income summary, bookkeeping export, and major expense evidence.",
    uploadRequirements: [
      { key: "income_summary", label: "Income summary", required: true },
      { key: "bookkeeping_export", label: "Bookkeeping export", required: true },
      { key: "expense_evidence", label: "Major expense evidence", required: false },
    ],
    prefill: false,
    when: (state) => state.selfEmployment,
  },
  {
    id: "pension",
    label: "Pension statements",
    category: "Retirement",
    priority: "High",
    description: "Annual pension letters, private pension statements, and withholding details.",
    forms: ["Anlage R"],
    ask: "Please upload annual pension statements and any withholding notices you received.",
    uploadRequirements: [
      { key: "pension_statement", label: "Annual pension statement", required: true },
      { key: "withholding_notice", label: "Withholding notice", required: false },
    ],
    prefill: true,
    when: (state) => state.pensionIncome,
  },
  {
    id: "foreign",
    label: "Foreign income and residency documents",
    category: "International",
    priority: "High",
    description:
      "Foreign payslips, tax assessments, residency certificates, treaty-related records, and proof of days abroad.",
    forms: ["Anlage AUS / WA-ESt / N-AUS"],
    ask: "Please upload foreign tax records, residency certificates, and any day-count or treaty evidence.",
    uploadRequirements: [
      { key: "foreign_tax_record", label: "Foreign tax record or assessment", required: true },
      { key: "residency_certificate", label: "Residency certificate", required: false },
      { key: "day_count_proof", label: "Day-count or treaty evidence", required: false },
    ],
    manualFields: [
      { key: "sourceCountry", label: "Source country", type: "text", placeholder: "Country" },
      { key: "foreignIncomeAmount", label: "Foreign income (EUR)", type: "number", placeholder: "0" },
    ],
    prefill: false,
    when: (state) => state.foreignConnection,
  },
];

const defaultState = {
  taxYear: String(new Date().getFullYear() - 1),
  firstName: "",
  lastName: "",
  city: "",
  maritalStatus: "single",
  jointFiling: false,
  childrenCount: "",
  hasChildren: false,
  hasSpouse: false,
  spouseFirstName: "",
  spouseLastName: "",
  spouseEmploymentIncome: false,
  spouseCapitalIncome: false,
  spouseSelfEmployment: false,
  spousePensionIncome: false,
  foreignConnection: false,
  employmentIncome: true,
  multipleEmployers: false,
  capitalIncome: false,
  rentalIncome: false,
  selfEmployment: false,
  pensionIncome: false,
  replacementBenefits: false,
  commutingCosts: false,
  homeOffice: false,
  educationCosts: false,
  insuranceExtra: false,
  donations: false,
  householdServices: false,
  extraordinaryBurden: false,
  childcareCosts: false,
  annualGrossSalary: "",
  incomeTaxWithheld: "",
  extraWorkExpenses: "",
  otherDeductions: "",
  childcareAmount: "",
  householdAmount: "",
  actualRefund: "",
  actualAmountDue: "",
  googleDriveApiKey: "",
  googleDriveClientId: "",
  googleDriveAppId: "",
  currentStep: 0,
  documentStatus: {},
};

let db;
let state = hydrateState();
let googleAccessToken = "";
let googleTokenClient;
let pdfjsModulePromise;
let pdfDiagnosticsState = {
  fileName: "",
  summary: null,
};

if (!IS_TEST_MODE) {
  init().catch((error) => {
    console.error(error);
    documentList.innerHTML =
      '<div class="empty-state">The app could not initialize local storage. Please reload the page.</div>';
  });
}

async function init() {
  db = await openDatabase();
  migrateDocumentStatus();
  renderTaxYears();
  populateForm();
  bindFormEvents();
  await render();
}

function hydrateState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return { ...defaultState, ...saved, documentStatus: saved?.documentStatus || {} };
  } catch (error) {
    return { ...defaultState };
  }
}

function migrateDocumentStatus() {
  const nextStatus = {};

  Object.entries(state.documentStatus).forEach(([docId, docState]) => {
    nextStatus[docId] = {
      done: Boolean(docState.done),
      notes: docState.notes || "",
      files: Array.isArray(docState.files) ? docState.files : [],
      manualData: docState.manualData || {},
    };
  });

  state.documentStatus = nextStatus;
  state.currentStep = clampStep(state.currentStep);
  persistState();
}

function persistState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function renderTaxYears() {
  const currentYear = new Date().getFullYear();
  taxYearSelect.innerHTML = "";

  for (let year = currentYear; year >= currentYear - 4; year -= 1) {
    const option = document.createElement("option");
    option.value = String(year);
    option.textContent = String(year);
    option.selected = String(year) === state.taxYear;
    taxYearSelect.append(option);
  }
}

function populateForm() {
  allStateFields.forEach((element) => {
    if (!element.name) {
      return;
    }

    if (element.type === "checkbox") {
      element.checked = Boolean(state[element.name]);
      return;
    }

    element.value = state[element.name] ?? "";
  });
}

function bindFormEvents() {
  taxYearSelect.addEventListener("change", async (event) => {
    state.taxYear = event.target.value;
    state.documentStatus = {};
    persistState();
    await render();
  });

  intakeForm.addEventListener("input", handleFormUpdate);
  intakeForm.addEventListener("change", handleFormUpdate);
  allStateFields.forEach((element) => {
    if (!intakeForm.contains(element)) {
      element.addEventListener("input", handleFormUpdate);
      element.addEventListener("change", handleFormUpdate);
    }
  });
  documentFilter.addEventListener("change", async () => {
    await render();
  });
  documentSearch.addEventListener("input", async () => {
    await render();
  });
  exportButton.addEventListener("click", exportSummary);
  backupButton.addEventListener("click", exportBackup);
  advisorExportButton.addEventListener("click", exportAdvisorPackage);
  snapshotButton.addEventListener("click", saveYearSnapshot);
  importFileInput.addEventListener("change", importBackup);
  googleDriveConnectButton.addEventListener("click", connectGoogleDrive);
  pdfDiagnosticsInput.addEventListener("change", handlePdfDiagnosticsUpload);
  pdfDiagnosticsClearButton.addEventListener("click", clearPdfDiagnostics);
  prevStepButton.addEventListener("click", () => {
    setCurrentStep(state.currentStep - 1);
  });
  nextStepButton.addEventListener("click", () => {
    setCurrentStep(state.currentStep + 1);
  });
  wizardStepButtons.forEach((button) => {
    button.addEventListener("click", () => {
      setCurrentStep(Number(button.dataset.stepTarget));
    });
  });
  resetButton.addEventListener("click", resetState);
}

async function handleFormUpdate(event) {
  const { name, type, checked, value } = event.target;

  if (!name) {
    return;
  }

  state[name] = type === "checkbox" ? checked : value;
  persistState();
  await render();
}

async function resetState() {
  const fileKeys = await listAllFileKeys();
  await Promise.all(fileKeys.map((fileKey) => deleteFileRecord(fileKey)));

  state = { ...defaultState, taxYear: state.taxYear };
  persistState();
  populateForm();
  await render();
}

function clampStep(value) {
  return Math.max(0, Math.min(WIZARD_STEPS.length - 1, Number(value) || 0));
}

function setCurrentStep(nextStep) {
  state.currentStep = clampStep(nextStep);
  persistState();
  renderWizard();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function getRelevantForms() {
  const forms = formsCatalog.filter((form) => form.when(state));

  if (
    state.hasSpouse &&
    (state.spouseEmploymentIncome ||
      state.spouseCapitalIncome ||
      state.spouseSelfEmployment ||
      state.spousePensionIncome)
  ) {
    const existingIds = new Set(forms.map((form) => form.id));

    if (state.spouseEmploymentIncome && !existingIds.has("n")) {
      forms.push(formsCatalog.find((form) => form.id === "n"));
    }

    if (state.spouseCapitalIncome && !existingIds.has("kap")) {
      forms.push(formsCatalog.find((form) => form.id === "kap"));
    }

    if (state.spouseSelfEmployment && !existingIds.has("s")) {
      forms.push(formsCatalog.find((form) => form.id === "s"));
    }

    if (state.spousePensionIncome && !existingIds.has("r")) {
      forms.push(formsCatalog.find((form) => form.id === "r"));
    }
  }

  return forms.filter(Boolean);
}

function getPrefillItems() {
  return prefillSources.filter((item) => item.when(state));
}

function getRequestedDocuments() {
  const docs = documentCatalog
    .filter((doc) => doc.when(state))
    .map((doc) => {
      if (doc.id === "children" && state.childcareCosts) {
        return {
          ...doc,
          description:
            "Childcare invoices, school confirmations, daycare contracts, and child insurance details if needed.",
        };
      }

      return { ...doc };
    });

  if (state.hasSpouse) {
    docs.push({
      id: "spouse-identity",
      label: "Spouse identity and tax account details",
      category: "Family",
      priority: "High",
      description:
        "Tax ID, name, and any existing Finanzamt reference for your spouse or civil partner.",
      forms: ["Hauptvordruck ESt 1 A"],
      ask: "Please upload or note your spouse's tax ID and any existing tax office reference.",
      uploadRequirements: [
        { key: "spouse_identity_proof", label: "Spouse tax reference document", required: true },
      ],
      manualFields: [
        { key: "spouseTaxId", label: "Spouse tax ID", type: "text", placeholder: "11-digit tax ID" },
        { key: "spouseSteuerNumber", label: "Spouse Steuernummer", type: "text", placeholder: "Optional" },
      ],
      prefill: false,
    });

    if (state.spouseEmploymentIncome) {
      docs.push({
        id: "spouse-wage-tax",
        label: "Spouse Lohnsteuerbescheinigung",
        category: "Family income",
        priority: "High",
        description: "Annual wage tax certificates for your spouse or civil partner.",
        forms: ["Anlage N"],
        ask: "Please upload the annual wage tax certificate for your spouse's employment income.",
        uploadRequirements: [
          { key: "spouse_wage_tax_certificate", label: "Spouse annual wage tax certificate", required: true },
        ],
        manualFields: [
          { key: "spouseEmployer", label: "Employer", type: "text", placeholder: "Employer name" },
          { key: "spouseWageTax", label: "Wage tax withheld (EUR)", type: "number", placeholder: "0" },
        ],
        prefill: true,
      });
    }

    if (state.spouseCapitalIncome) {
      docs.push({
        id: "spouse-capital",
        label: "Spouse capital income statements",
        category: "Family income",
        priority: "High",
        description: "Annual tax statements from banks or brokers for your spouse.",
        forms: ["Anlage KAP"],
        ask: "Please upload your spouse's annual bank or brokerage tax statements.",
        uploadRequirements: [
          { key: "spouse_bank_tax_statement", label: "Spouse bank or broker tax statement", required: true },
        ],
        manualFields: [
          { key: "spouseBankName", label: "Bank or broker", type: "text", placeholder: "Provider" },
          { key: "spouseCapitalAmount", label: "Capital income (EUR)", type: "number", placeholder: "0" },
        ],
        prefill: true,
      });
    }

    if (state.spouseSelfEmployment) {
      docs.push({
        id: "spouse-self-employment",
        label: "Spouse freelance income and expense records",
        category: "Family income",
        priority: "High",
        description: "Income summaries, invoices, expenses, and bookkeeping for your spouse.",
        forms: ["Anlage S"],
        ask: "Please upload your spouse's self-employment summaries and key expense evidence.",
        uploadRequirements: [
          { key: "spouse_income_summary", label: "Spouse income summary", required: true },
          { key: "spouse_expense_evidence", label: "Spouse expense evidence", required: false },
        ],
        manualFields: [
          { key: "spouseBusinessIncome", label: "Business income (EUR)", type: "number", placeholder: "0" },
          { key: "spouseBusinessExpenses", label: "Business expenses (EUR)", type: "number", placeholder: "0" },
        ],
        prefill: false,
      });
    }

    if (state.spousePensionIncome) {
      docs.push({
        id: "spouse-pension",
        label: "Spouse pension statements",
        category: "Family income",
        priority: "High",
        description: "Annual pension letters and withholding details for your spouse.",
        forms: ["Anlage R"],
        ask: "Please upload your spouse's annual pension statements.",
        uploadRequirements: [
          { key: "spouse_pension_statement", label: "Spouse annual pension statement", required: true },
        ],
        manualFields: [
          { key: "spousePensionProvider", label: "Pension provider", type: "text", placeholder: "Provider" },
          { key: "spousePensionAmount", label: "Pension amount (EUR)", type: "number", placeholder: "0" },
        ],
        prefill: true,
      });
    }
  }

  return docs;
}

async function render() {
  state.currentStep = clampStep(state.currentStep);
  const relevantForms = getRelevantForms();
  const prefillItems = getPrefillItems();
  const requestedDocuments = getRequestedDocuments();
  const visibleDocuments = filterDocuments(requestedDocuments);

  renderMiniCards(formsList, relevantForms, (form) => ({
    title: form.label,
    description: form.description,
  }));

  renderMiniCards(prefillList, prefillItems, (item) => ({
    title: item.label,
    description: item.description,
  }));

  renderProfileSummary(relevantForms);
  renderActionPlan(requestedDocuments);
  renderRefundEstimate();
  renderOfficialDataSummary();
  renderGoogleDriveStatus();
  renderSmartChecks(requestedDocuments);
  renderBescheidComparison();
  renderCarryForwardSummary();
  renderElsterWizard(relevantForms, requestedDocuments);
  renderElsterSelfGuide(relevantForms, requestedDocuments);
  renderPdfDiagnostics();
  renderWizard();
  await renderDocuments(visibleDocuments, requestedDocuments.length);
  renderOverview(relevantForms, requestedDocuments);
}

function renderWizard() {
  const currentStep = clampStep(state.currentStep);
  const current = WIZARD_STEPS[currentStep];

  wizardPanels.forEach((panel) => {
    const panelStep = Number(panel.dataset.wizardStep);
    panel.classList.toggle("wizard-hidden", panelStep !== currentStep);
  });

  wizardStepButtons.forEach((button) => {
    const isActive = Number(button.dataset.stepTarget) === currentStep;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-current", isActive ? "step" : "false");
  });

  wizardStepLabel.textContent = `${current.label}: ${current.description}`;
  wizardProgressCopy.textContent = `Step ${currentStep + 1} of ${WIZARD_STEPS.length}`;
  prevStepButton.disabled = currentStep === 0;
  nextStepButton.disabled = currentStep === WIZARD_STEPS.length - 1;
  nextStepButton.textContent = currentStep === WIZARD_STEPS.length - 1 ? "Done" : "Next";
}

function renderPdfDiagnostics() {
  const lines = [];

  if (!pdfDiagnosticsState.summary) {
    lines.push("No PDF tested yet.");
    lines.push("Choose a PDF in the review step to run a live parser check.");
    pdfDiagnosticsSummary.innerHTML = lines
      .map((line) => `<div class="summary-line">${escapeHtml(line)}</div>`)
      .join("");
    pdfDiagnosticsText.textContent = "The extracted text preview will appear here after parsing.";
    return;
  }

  lines.push(`File: ${pdfDiagnosticsState.fileName}`);
  lines.push(formatPdfSummary(pdfDiagnosticsState.summary));

  if (pdfDiagnosticsState.summary.error) {
    lines.push(`Error: ${pdfDiagnosticsState.summary.error}`);
  }

  pdfDiagnosticsSummary.innerHTML = lines
    .map((line) => `<div class="summary-line">${escapeHtml(line)}</div>`)
    .join("");
  pdfDiagnosticsText.textContent =
    pdfDiagnosticsState.summary.extractedText ||
    pdfDiagnosticsState.summary.textPreview ||
    "No text extracted from this PDF.";
}

async function handlePdfDiagnosticsUpload(event) {
  const file = event.target.files?.[0];

  if (!file) {
    return;
  }

  const summary = await getPdfSummaryForFile(file);
  pdfDiagnosticsState = {
    fileName: file.name,
    summary,
  };
  renderPdfDiagnostics();
}

function clearPdfDiagnostics() {
  pdfDiagnosticsState = {
    fileName: "",
    summary: null,
  };
  pdfDiagnosticsInput.value = "";
  renderPdfDiagnostics();
}

function filterDocuments(documents) {
  const filterValue = documentFilter.value;
  const searchValue = documentSearch.value.trim().toLowerCase();

  return documents.filter((doc) => {
    const status = getDocumentStatus(doc.id);

    if (filterValue === "missing" && status.done) {
      return false;
    }

    if (filterValue === "ready" && !status.done) {
      return false;
    }

    if (filterValue === "high" && doc.priority !== "High") {
      return false;
    }

    if (!searchValue) {
      return true;
    }

    const haystack = [doc.label, doc.category, doc.priority, doc.description, doc.forms.join(" ")]
      .join(" ")
      .toLowerCase();

    return haystack.includes(searchValue);
  });
}

function renderMiniCards(container, items, formatItem) {
  container.innerHTML = "";

  if (!items.length) {
    container.innerHTML = '<div class="empty-state">No matching items yet.</div>';
    return;
  }

  items.forEach((item) => {
    const card = document.createElement("article");
    card.className = "mini-card";
    const formatted = formatItem(item);
    card.innerHTML = `<h4>${escapeHtml(formatted.title)}</h4><p>${escapeHtml(
      formatted.description,
    )}</p>`;
    container.append(card);
  });
}

function renderProfileSummary(relevantForms) {
  const familyNames = [
    [state.firstName, state.lastName].filter(Boolean).join(" "),
    state.hasSpouse ? [state.spouseFirstName, state.spouseLastName].filter(Boolean).join(" ") : "",
  ].filter(Boolean);

  const rows = [
    `Tax year: ${state.taxYear}`,
    `Filing profile: ${labelMaritalStatus(state.maritalStatus)}${state.city ? ` in ${state.city}` : ""}`,
    `Likely form count: ${relevantForms.length}`,
  ];

  if (familyNames.length) {
    rows.push(`People covered: ${familyNames.join(" and ")}`);
  }

  if (state.hasSpouse) {
    rows.push(state.jointFiling ? "Joint family filing is selected." : "Spouse details are included.");
  }

  if (state.hasChildren) {
    rows.push(
      `Children or childcare claims are in scope${toNumber(state.childrenCount) ? ` for ${toNumber(state.childrenCount)} child(ren)` : ""}.`,
    );
  }

  if (state.foreignConnection) {
    rows.push("International tax facts detected. Review the foreign-income annexes carefully.");
  }

  if (state.multipleEmployers) {
    rows.push("Multiple employers selected. Make sure each annual wage tax certificate is uploaded.");
  }

  profileSummary.innerHTML = rows
    .map((row) => `<div class="summary-line">${escapeHtml(row)}</div>`)
    .join("");
}

function renderActionPlan(documents) {
  const urgent = documents.filter((doc) => doc.priority === "High" && !getDocumentStatus(doc.id).done);
  const firstMissing = urgent[0] || documents.find((doc) => !getDocumentStatus(doc.id).done);
  const notesNeeded = documents.filter(
    (doc) => !getDocumentStatus(doc.id).notes && !getDocumentStatus(doc.id).done,
  );

  const actions = [
    `Start with ${documents.length ? documents[0].label : "your profile details"} to unlock the checklist.`,
  ];

  if (firstMissing) {
    actions.push(firstMissing.ask);
  }

  if (state.employmentIncome && state.multipleEmployers) {
    actions.push("Check that you have one Lohnsteuerbescheinigung for every employer in the tax year.");
  }

  if (state.hasSpouse && !state.spouseFirstName) {
    actions.push("Add your spouse or partner details so the family return summary is complete.");
  }

  if (state.hasSpouse && state.jointFiling) {
    actions.push("For a joint filing, make sure both adults' income documents are uploaded before you export the summary.");
  }

  if (state.foreignConnection) {
    actions.push("Keep foreign tax assessments and residency evidence together because treaty questions usually depend on dates and source country.");
  }

  if (notesNeeded.length > 2) {
    actions.push("Where you do not have the document yet, leave a note with who needs to provide it and when you expect it.");
  }

  if (!toNumber(state.incomeTaxWithheld)) {
    actions.push("Add your annual gross salary and withheld income tax in the dashboard to see a rough refund estimate.");
  }

  actionPlanList.innerHTML = actions
    .slice(0, 4)
    .map((action) => `<div class="action-item">${escapeHtml(action)}</div>`)
    .join("");
}

function renderRefundEstimate() {
  const gross = toNumber(state.annualGrossSalary);
  const withheld = toNumber(state.incomeTaxWithheld);
  const work = toNumber(state.extraWorkExpenses);
  const other = toNumber(state.otherDeductions);
  const childcare = toNumber(state.childcareAmount);
  const household = toNumber(state.householdAmount);

  if (!gross || !withheld) {
    estimatedRefund.textContent = "EUR 0";
    estimatedRefundNote.textContent =
      "Enter at least combined annual gross salary and withheld income tax for a rough family estimate.";
    return;
  }

  const marginalRate = guessMarginalRate(gross);
  const deductionBenefit = (work + other) * marginalRate;
  const childcareBenefit = Math.min(childcare * 0.6667, 4000) * marginalRate;
  const householdBenefit = Math.min(household * 0.2, 1200);
  const estimate = Math.max(0, Math.min(withheld, deductionBenefit + childcareBenefit + householdBenefit));

  estimatedRefund.textContent = formatCurrency(estimate);
  estimatedRefundNote.textContent =
    `Assumes an approximate marginal tax rate of ${Math.round(marginalRate * 100)}% and treats combined withheld wage tax as the ceiling for this rough family reclaim estimate.`;
}

function renderOfficialDataSummary() {
  const lines = [
    "Direct Finanzamt access is not available from this app.",
    "The official route is Mein ELSTER's pre-filled tax return service after registration, certificate retrieval consent, and login with your tax ID.",
    "ELSTER says this can include master data plus up to the last four years of certain stored certificates such as wage tax, benefits, insurance, and pension information.",
    "From July 1, 2026, the official 'Steuererklaerung mit einem Klick' rollout starts for an initial limited group in MeinELSTER+ rather than as an open public API.",
  ];

  officialDataSummary.innerHTML = lines
    .map((line) => `<div class="summary-line">${escapeHtml(line)}</div>`)
    .join("");
}

function renderGoogleDriveStatus() {
  const lines = [];

  if (!state.googleDriveApiKey || !state.googleDriveClientId || !state.googleDriveAppId) {
    lines.push("Add a Google API key, OAuth client ID, and Google Cloud project number before connecting.");
    lines.push("This uses Google Picker plus read-only Drive access to import files into the local document vault.");
  } else {
    lines.push("Google Drive settings are filled in.");
    lines.push(
      googleAccessToken
        ? "Google Drive is connected for this browser session."
        : "Click Connect Google Drive to authorize access in a popup.",
    );
  }

  lines.push("Google Docs, Sheets, and Slides are imported as PDF when possible.");

  googleDriveStatus.innerHTML = lines
    .map((line) => `<div class="summary-line">${escapeHtml(line)}</div>`)
    .join("");
}

function renderSmartChecks(documents) {
  const checks = [];

  if (!state.firstName || !state.lastName) {
    checks.push("Add the main taxpayer's first and last name.");
  }

  if (state.hasSpouse && (!state.spouseFirstName || !state.spouseLastName)) {
    checks.push("Add the spouse or civil partner's full name.");
  }

  if (state.jointFiling && !state.hasSpouse) {
    checks.push("Joint filing is selected, but no spouse or partner is included yet.");
  }

  if (state.hasChildren && !toNumber(state.childrenCount)) {
    checks.push("Children are in scope. Add the number of children for a clearer family summary.");
  }

  if (state.childcareCosts && !toNumber(state.childcareAmount)) {
    checks.push("Childcare costs are selected, but no childcare amount is entered in the dashboard.");
  }

  if (state.householdServices && !toNumber(state.householdAmount)) {
    checks.push("Household services are selected, but no household amount is entered in the dashboard.");
  }

  if ((state.employmentIncome || state.spouseEmploymentIncome) && !toNumber(state.incomeTaxWithheld)) {
    checks.push("Employment income exists, but combined withheld income tax is still missing.");
  }

  if (documents.some((doc) => doc.priority === "High" && !getDocumentStatus(doc.id).done)) {
    checks.push("There are still high-priority documents missing.");
  }

  if (!checks.length) {
    checks.push("No obvious gaps detected. The return looks well prepared for a local organizer.");
  }

  smartCheckList.innerHTML = checks
    .map((check) => `<div class="action-item">${escapeHtml(check)}</div>`)
    .join("");
}

function renderBescheidComparison() {
  const estimate = calculateRefundEstimate();
  const actualRefund = toNumber(state.actualRefund);
  const actualDue = toNumber(state.actualAmountDue);
  const lines = [];

  if (!actualRefund && !actualDue) {
    lines.push("After you receive the Steuerbescheid, enter the actual refund or amount due here.");
    lines.push("The app will help you compare the Finanzamt result against this planning estimate.");
  } else if (actualRefund) {
    const delta = actualRefund - estimate;
    lines.push(`Actual refund entered: ${formatCurrency(actualRefund)}.`);
    lines.push(
      delta >= 0
        ? `This is ${formatCurrency(delta)} above the app's rough estimate.`
        : `This is ${formatCurrency(Math.abs(delta))} below the app's rough estimate.`,
    );
  } else if (actualDue) {
    lines.push(`Actual amount due entered: ${formatCurrency(actualDue)}.`);
    lines.push(
      "If the Finanzamt result differs a lot from your expectation, compare your uploaded documents and ELSTER entries against the notice.",
    );
  }

  bescheidSummary.innerHTML = lines
    .map((line) => `<div class="summary-line">${escapeHtml(line)}</div>`)
    .join("");
}

function renderCarryForwardSummary() {
  const snapshotKey = getSnapshotStorageKey(Number(state.taxYear) - 1);
  const previousSnapshot = localStorage.getItem(snapshotKey);
  const lines = [];

  if (previousSnapshot) {
    try {
      const parsed = JSON.parse(previousSnapshot);
      lines.push(`Previous snapshot found for ${parsed.taxYear}.`);
      lines.push(
        `Household carried there: ${[parsed.firstName, parsed.lastName, parsed.spouseFirstName, parsed.spouseLastName]
          .filter(Boolean)
          .join(", ") || "Unnamed household"}.`,
      );
      lines.push("Use Export backup / Import backup to move recurring data between browsers or devices.");
    } catch (error) {
      lines.push("A previous-year snapshot exists but could not be read cleanly.");
    }
  } else {
    lines.push(`No snapshot found for ${Number(state.taxYear) - 1}.`);
    lines.push("Use Save year snapshot after finishing a tax year to create carry-forward context for next year.");
  }

  carryForwardSummary.innerHTML = lines
    .map((line) => `<div class="summary-line">${escapeHtml(line)}</div>`)
    .join("");
}

function renderElsterWizard(relevantForms, requestedDocuments) {
  const missingHighPriorityCount = requestedDocuments.filter(
    (doc) => doc.priority === "High" && !getDocumentStatus(doc.id).done,
  ).length;
  const formLine = relevantForms.length
    ? `For your current answers, start in Mein ELSTER with ${relevantForms
        .map((form) => form.label)
        .join(", ")}.`
    : "Review your household answers first so the app can suggest the right ELSTER forms.";
  const steps = [
    "1. Register or log in to Mein ELSTER and keep your certificate file plus password ready for the login step.",
    "2. Open the Einkommensteuererklärung for the selected year and use this app's Return Map as your form checklist.",
    "3. Turn on the pre-filled return service if available, then compare ELSTER's imported values with your own records here.",
    missingHighPriorityCount
      ? `4. Finish the ${missingHighPriorityCount} remaining high-priority item${missingHighPriorityCount === 1 ? "" : "s"} in this helper before you submit.`
      : "4. Your high-priority preparation items are covered, so you can move into final ELSTER entry and review.",
    formLine,
  ];

  elsterWizard.innerHTML = steps
    .map((step) => `<div class="summary-line">${escapeHtml(step)}</div>`)
    .join("");
}

function renderElsterSelfGuide(relevantForms, requestedDocuments) {
  const highPriorityMissing = requestedDocuments.filter(
    (doc) => doc.priority === "High" && !getDocumentStatus(doc.id).done,
  );
  const likelyFormNames = relevantForms.map((form) => form.label).join(", ");
  const lines = [
    `1. Finish the Household and Documents steps in this app first. That gives you a working list of ${requestedDocuments.length} document request${
      requestedDocuments.length === 1 ? "" : "s"
    } and ${relevantForms.length} likely ELSTER form${relevantForms.length === 1 ? "" : "s"}.`,
    "2. In Mein ELSTER, log in with your certificate file or other active ELSTER login method, then open the income-tax return for the selected year.",
    likelyFormNames
      ? `3. Add the likely forms shown here: ${likelyFormNames}. Use the values and notes from each document card as you fill those sections in ELSTER.`
      : "3. If no forms are listed yet, return to the Household step and answer more questions before you start entering data in ELSTER.",
    "4. If you use ELSTER's pre-filled return service, compare each imported value against the records in this app before accepting it.",
    "5. For items that can be typed directly here, transfer those numbers into ELSTER even if you do not upload a supporting file in this helper.",
    "6. Keep your receipts and supporting PDFs organized here. For many income-tax items you normally keep the evidence and only send it later if the Finanzamt asks for it.",
    "7. Before submitting, review bank details, spouse and children data, and whether every active form section is complete in Mein ELSTER.",
    "8. After electronic submission, save ELSTER's confirmation, wait for the Steuerbescheid, then compare the official result with the estimate in this app.",
  ];

  if (highPriorityMissing.length) {
    lines.splice(
      1,
      0,
      `Before you log in, the most important missing items are: ${highPriorityMissing
        .slice(0, 3)
        .map((doc) => doc.label)
        .join(", ")}${highPriorityMissing.length > 3 ? ", and more." : "."}`,
    );
  }

  elsterSelfGuide.innerHTML = lines
    .map((line) => `<div class="summary-line">${escapeHtml(line)}</div>`)
    .join("");
}

async function renderDocuments(documents, totalCount) {
  documentList.innerHTML = "";

  if (!documents.length) {
    documentList.innerHTML =
      `<div class="empty-state">${
        totalCount
          ? "No documents match the current filter or search."
          : "Answer more questions to generate a document request list."
      }</div>`;
    return;
  }

  for (const doc of documents) {
    const fragment = template.content.cloneNode(true);
    const root = fragment.querySelector(".document-card");
    const doneCheckbox = fragment.querySelector(".document-done");
    const notesInput = fragment.querySelector(".document-notes");
    const filesContainer = fragment.querySelector(".document-files");
    const askLine = fragment.querySelector(".document-ask");
    const snapshotLine = fragment.querySelector(".document-snapshot");
    const manualContainer = fragment.querySelector(".document-manual");
    const uploadSlotsContainer = fragment.querySelector(".document-upload-slots");
    const detailToggle = fragment.querySelector(".document-details");
    const deleteButton = fragment.querySelector(".document-clear");
    const status = getDocumentStatus(doc.id);
    const uploadRequirements = getUploadRequirements(doc);
    const filledRequirementCount = uploadRequirements.filter(
      (requirement) => getFilesForRequirement(status, requirement.key).length > 0,
    ).length;
    const manualReadyCount = (doc.manualFields || []).filter((field) => {
      const value = status.manualData?.[field.key];
      return value !== undefined && value !== null && String(value).trim() !== "";
    }).length;

    fragment.querySelector(".document-title").textContent = doc.label;
    fragment.querySelector(".document-badge").textContent = doc.category;
    fragment.querySelector(".document-priority").textContent = `${doc.priority} priority`;
    fragment.querySelector(".document-description").textContent = doc.description;
    fragment.querySelector(".document-meta").textContent =
      `Likely form: ${doc.forms.join(", ")}${doc.prefill ? " • ELSTER may already know part of this data" : ""}`;
    askLine.textContent = doc.ask;
    snapshotLine.textContent = [
      filledRequirementCount
        ? `${filledRequirementCount} of ${uploadRequirements.length} file slot${
            uploadRequirements.length === 1 ? "" : "s"
          } filled`
        : `${uploadRequirements.length} file slot${uploadRequirements.length === 1 ? "" : "s"} to review`,
      doc.manualFields?.length
        ? manualReadyCount
          ? `${manualReadyCount} direct entr${manualReadyCount === 1 ? "y" : "ies"} added`
          : "Direct entry available"
        : "",
      status.notes ? "Has notes" : "",
    ]
      .filter(Boolean)
      .join(" • ");

    doneCheckbox.checked = Boolean(status.done);
    notesInput.value = status.notes || "";
    detailToggle.open = !status.done && (doc.priority === "High" || !status.files?.length);

    if (doc.manualFields?.length) {
      const manualBox = document.createElement("section");
      manualBox.className = "manual-box";
      manualBox.innerHTML = `<h4>Direct entry</h4><p class="source-note">You can fill in key facts here even if you do not upload a document yet.</p>`;
      const manualGrid = document.createElement("div");
      manualGrid.className = "manual-grid";

      doc.manualFields.forEach((field) => {
        const label = document.createElement("label");
        label.className = "field";

        const title = document.createElement("span");
        title.textContent = field.label;

        const input = document.createElement("input");
        input.type = field.type || "text";
        input.placeholder = field.placeholder || "";
        input.value = status.manualData?.[field.key] || "";
        input.addEventListener("input", async () => {
          const currentStatus = getDocumentStatus(doc.id);
          const manualData = {
            ...(currentStatus.manualData || {}),
            [field.key]: input.value,
          };
          await updateDocumentStatus(doc.id, {
            ...currentStatus,
            manualData,
            done: deriveDocumentDone(doc, {
              ...currentStatus,
              manualData,
            }),
          });
        });

        label.append(title, input);
        manualGrid.append(label);
      });

      manualBox.append(manualGrid);
      manualContainer.append(manualBox);
    }

    doneCheckbox.addEventListener("change", async () => {
      await updateDocumentStatus(doc.id, { ...getDocumentStatus(doc.id), done: doneCheckbox.checked });
    });

    notesInput.addEventListener("input", async () => {
      await updateDocumentStatus(doc.id, { ...getDocumentStatus(doc.id), notes: notesInput.value });
    });

    uploadRequirements.forEach((requirement) => {
      const slot = document.createElement("section");
      slot.className = "upload-slot";

      const title = document.createElement("h4");
      title.textContent = requirement.label;

      const description = document.createElement("p");
      description.className = "source-note";
      description.textContent = requirement.required
        ? "Required upload slot."
        : "Optional upload slot.";

      const controls = document.createElement("div");
      controls.className = "button-row top-gap";

      const uploadLabel = document.createElement("label");
      uploadLabel.className = "ghost-button import-button";
      uploadLabel.textContent = "Choose file";

      const uploadInput = document.createElement("input");
      uploadInput.type = "file";
      uploadInput.hidden = true;
      uploadLabel.append(uploadInput);

      const driveButton = document.createElement("button");
      driveButton.type = "button";
      driveButton.className = "ghost-button";
      driveButton.textContent = "Import from Google Drive";

      const requirementFiles = getFilesForRequirement(status, requirement.key);
      const requirementList = document.createElement("div");
      requirementList.className = "document-files";

      uploadInput.addEventListener("change", async () => {
        const selectedFile = uploadInput.files?.[0];

        if (!selectedFile) {
          return;
        }

        await replaceRequirementFile(doc, requirement, selectedFile);
      });

      driveButton.addEventListener("click", async () => {
        await importFromGoogleDriveForRequirement(doc, requirement);
      });

      if (requirementFiles.length) {
        requirementFiles.forEach((file) => {
          const row = document.createElement("div");
          row.className = "file-row";

          const chip = document.createElement("span");
          chip.className = "file-chip";
          chip.textContent = `${file.name} (${file.sizeLabel})`;

          const pdfInfo = document.createElement("span");
          pdfInfo.className = "source-note";
          pdfInfo.textContent = formatPdfSummary(file.pdfSummary);

          const openButton = document.createElement("button");
          openButton.type = "button";
          openButton.className = "chip-button";
          openButton.textContent = "Open";
          openButton.addEventListener("click", async () => {
            await openStoredFile(file.id);
          });

          const removeButton = document.createElement("button");
          removeButton.type = "button";
          removeButton.className = "chip-button muted-chip";
          removeButton.textContent = "Remove";
          removeButton.addEventListener("click", async () => {
            await deleteFileRecord(file.id);
            const currentStatus = getDocumentStatus(doc.id);
            const nextFiles = currentStatus.files.filter((entry) => entry.id !== file.id);
            await updateDocumentStatus(doc.id, {
              ...currentStatus,
              done: deriveDocumentDone(doc, { ...currentStatus, files: nextFiles }),
              files: nextFiles,
            });
          });

          row.append(chip, openButton, removeButton, pdfInfo);
          requirementList.append(row);
        });
      } else {
        requirementList.innerHTML = '<span class="source-note">No file attached for this specific requirement yet.</span>';
      }

      controls.append(uploadLabel, driveButton);
      slot.append(title, description, controls, requirementList);
      uploadSlotsContainer.append(slot);
    });

    deleteButton.addEventListener("click", async () => {
      const currentStatus = getDocumentStatus(doc.id);
      await Promise.all((currentStatus.files || []).map((file) => deleteFileRecord(file.id)));
      await updateDocumentStatus(doc.id, {
        done: deriveDocumentDone(doc, { ...currentStatus, files: [] }),
        notes: currentStatus.notes,
        files: [],
        manualData: currentStatus.manualData || {},
      });
    });

    if (status.files?.length) {
      status.files.forEach((file) => {
        const row = document.createElement("div");
        row.className = "file-row";

        const chip = document.createElement("span");
        chip.className = "file-chip";
        chip.textContent = `${file.requirementLabel || "Unclassified"}: ${file.name} (${file.sizeLabel})`;

        const pdfInfo = document.createElement("span");
        pdfInfo.className = "source-note";
        pdfInfo.textContent = formatPdfSummary(file.pdfSummary);

        const openButton = document.createElement("button");
        openButton.type = "button";
        openButton.className = "chip-button";
        openButton.textContent = "Open";
        openButton.addEventListener("click", async () => {
          await openStoredFile(file.id);
        });

        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.className = "chip-button muted-chip";
        removeButton.textContent = "Remove";
        removeButton.addEventListener("click", async () => {
          await deleteFileRecord(file.id);
          const currentStatus = getDocumentStatus(doc.id);
          const nextFiles = currentStatus.files.filter((entry) => entry.id !== file.id);
          await updateDocumentStatus(doc.id, {
            ...currentStatus,
            done: deriveDocumentDone(doc, { ...currentStatus, files: nextFiles }),
            files: nextFiles,
          });
        });

        row.append(chip, openButton, removeButton, pdfInfo);
        filesContainer.append(row);
      });
    } else {
      filesContainer.innerHTML = '<span class="source-note">No files attached yet.</span>';
    }

    if (status.done) {
      root.classList.add("is-ready");
    }

    documentList.append(fragment);
  }
}

function getDocumentStatus(docId) {
  return state.documentStatus[docId] || { done: false, notes: "", files: [], manualData: {} };
}

function deriveDocumentDone(doc, status) {
  const uploadRequirements = getUploadRequirements(doc);

  if (uploadRequirements.length) {
    const requiredKeys = uploadRequirements.filter((item) => item.required).map((item) => item.key);
    const uploadedKeys = new Set((status.files || []).map((file) => file.requirementKey));

    if (requiredKeys.length && requiredKeys.every((key) => uploadedKeys.has(key))) {
      return true;
    }
  }

  if (status.files?.length) {
    return true;
  }

  if (!doc.manualFields?.length) {
    return Boolean(status.done);
  }

  return doc.manualFields.some((field) => {
    const value = status.manualData?.[field.key];
    return value !== undefined && value !== null && String(value).trim() !== "";
  });
}

function getUploadRequirements(doc) {
  return doc.uploadRequirements?.length
    ? doc.uploadRequirements
    : [{ key: "primary", label: `${doc.label} document`, required: true }];
}

function getFilesForRequirement(status, requirementKey) {
  return (status.files || []).filter((file) => file.requirementKey === requirementKey);
}

async function replaceRequirementFile(doc, requirement, file, metadata = {}) {
  const currentStatus = getDocumentStatus(doc.id);
  const existingFiles = getFilesForRequirement(currentStatus, requirement.key);

  await Promise.all(existingFiles.map((existingFile) => deleteFileRecord(existingFile.id)));

  const remainingFiles = (currentStatus.files || []).filter(
    (entry) => entry.requirementKey !== requirement.key,
  );
  const savedFile = await saveFileRecord(doc.id, file, {
    ...metadata,
    requirementKey: requirement.key,
    requirementLabel: requirement.label,
  });

  await updateDocumentStatus(doc.id, {
    ...currentStatus,
    done: deriveDocumentDone(doc, {
      ...currentStatus,
      files: [...remainingFiles, savedFile],
    }),
    files: [...remainingFiles, savedFile],
  });
}

async function updateDocumentStatus(docId, nextStatus) {
  state.documentStatus = {
    ...state.documentStatus,
    [docId]: {
      done: Boolean(nextStatus.done),
      notes: nextStatus.notes || "",
      files: Array.isArray(nextStatus.files) ? nextStatus.files : [],
      manualData: nextStatus.manualData || {},
    },
  };
  persistState();
  await render();
}

function renderOverview(relevantForms, requestedDocuments) {
  const completed = requestedDocuments.filter((doc) => getDocumentStatus(doc.id).done).length;
  const progress = requestedDocuments.length
    ? Math.round((completed / requestedDocuments.length) * 100)
    : 0;

  document.querySelector("#forms-count").textContent = String(relevantForms.length);
  document.querySelector("#docs-count").textContent = String(requestedDocuments.length);
  document.querySelector("#progress-number").textContent = `${progress}%`;

  const primaryName = [state.firstName, state.lastName].filter(Boolean).join(" ");
  const spouseName = state.hasSpouse
    ? [state.spouseFirstName, state.spouseLastName].filter(Boolean).join(" ")
    : "";
  const name = [primaryName, spouseName].filter(Boolean).join(" + ");

  document.querySelector("#forms-caption").textContent = name
    ? `${name}'s likely filing map for ${state.taxYear}.`
    : `Likely filing map for ${state.taxYear}.`;
  document.querySelector("#docs-caption").textContent = requestedDocuments.length
    ? "The checklist is tailored to your answers and upload status."
    : "Add income or deduction details to build your checklist.";
  document.querySelector("#progress-caption").textContent = requestedDocuments.length
    ? `${completed} of ${requestedDocuments.length} requested document groups marked ready.`
    : "No requested documents yet.";
}

function exportSummary() {
  const relevantForms = getRelevantForms();
  const requestedDocuments = getRequestedDocuments();
  const missingDocuments = requestedDocuments
    .filter((doc) => !getDocumentStatus(doc.id).done)
    .map((doc) => doc.label);

  const payload = {
    taxYear: state.taxYear,
    generatedAt: new Date().toISOString(),
    profile: {
      firstName: state.firstName,
      lastName: state.lastName,
      city: state.city,
      maritalStatus: state.maritalStatus,
      jointFiling: state.jointFiling,
      childrenCount: toNumber(state.childrenCount),
      hasSpouse: state.hasSpouse,
      spouseFirstName: state.spouseFirstName,
      spouseLastName: state.spouseLastName,
    },
    flags: {
      hasChildren: state.hasChildren,
      foreignConnection: state.foreignConnection,
      employmentIncome: state.employmentIncome,
      multipleEmployers: state.multipleEmployers,
      capitalIncome: state.capitalIncome,
      rentalIncome: state.rentalIncome,
      selfEmployment: state.selfEmployment,
      pensionIncome: state.pensionIncome,
      replacementBenefits: state.replacementBenefits,
      commutingCosts: state.commutingCosts,
      homeOffice: state.homeOffice,
      educationCosts: state.educationCosts,
      insuranceExtra: state.insuranceExtra,
      donations: state.donations,
      householdServices: state.householdServices,
      extraordinaryBurden: state.extraordinaryBurden,
      childcareCosts: state.childcareCosts,
      spouseEmploymentIncome: state.spouseEmploymentIncome,
      spouseCapitalIncome: state.spouseCapitalIncome,
      spouseSelfEmployment: state.spouseSelfEmployment,
      spousePensionIncome: state.spousePensionIncome,
      annualGrossSalary: toNumber(state.annualGrossSalary),
      incomeTaxWithheld: toNumber(state.incomeTaxWithheld),
      extraWorkExpenses: toNumber(state.extraWorkExpenses),
      otherDeductions: toNumber(state.otherDeductions),
      childcareAmount: toNumber(state.childcareAmount),
      householdAmount: toNumber(state.householdAmount),
      googleDriveConfigured: Boolean(
        state.googleDriveApiKey && state.googleDriveClientId && state.googleDriveAppId,
      ),
    },
    estimatedRefundPotential: calculateRefundEstimate(),
    likelyForms: relevantForms.map((form) => ({
      label: form.label,
      description: form.description,
    })),
    requestedDocuments: requestedDocuments.map((doc) => ({
      label: doc.label,
      category: doc.category,
      priority: doc.priority,
      ask: doc.ask,
      likelyForms: doc.forms,
      status: getDocumentStatus(doc.id),
    })),
    missingDocuments,
    sources: sourceLinks,
    note:
      "This export is a preparation checklist for a German tax return, not legal advice and not an ELSTER submission file.",
  };

  downloadBlob(
    new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }),
    `tax-return-helper-${state.taxYear}.json`,
  );
}

function exportBackup() {
  const payload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    state,
    snapshots: collectSnapshots(),
  };

  downloadBlob(
    new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }),
    `tax-return-helper-backup-${state.taxYear}.json`,
  );
}

async function connectGoogleDrive() {
  try {
    await ensureGoogleDriveAccessToken();
  } catch (error) {
    console.error(error);
  }

  renderGoogleDriveStatus();
}

async function importFromGoogleDriveForRequirement(doc, requirement) {
  try {
    const accessToken = await ensureGoogleDriveAccessToken();
    const pickedDocs = await openGooglePicker(accessToken);

    if (!pickedDocs.length) {
      return;
    }

    const imported = await downloadGoogleDriveDocument(pickedDocs[0], accessToken);
    await replaceRequirementFile(doc, requirement, imported.file, {
      source: "google-drive",
      externalId: imported.externalId,
    });
  } catch (error) {
    console.error(error);
  }
}

function exportAdvisorPackage() {
  const requestedDocuments = getRequestedDocuments();
  const payload = {
    taxYear: state.taxYear,
    household: {
      mainTaxpayer: `${state.firstName} ${state.lastName}`.trim(),
      spouse: state.hasSpouse ? `${state.spouseFirstName} ${state.spouseLastName}`.trim() : "",
      maritalStatus: state.maritalStatus,
      jointFiling: state.jointFiling,
      childrenCount: toNumber(state.childrenCount),
      city: state.city,
    },
    likelyForms: getRelevantForms().map((form) => form.label),
    missingHighPriorityDocuments: requestedDocuments
      .filter((doc) => doc.priority === "High" && !getDocumentStatus(doc.id).done)
      .map((doc) => doc.label),
    estimate: {
      refundPotential: calculateRefundEstimate(),
      incomeTaxWithheld: toNumber(state.incomeTaxWithheld),
      annualGrossSalary: toNumber(state.annualGrossSalary),
    },
    notes: requestedDocuments
      .filter((doc) => getDocumentStatus(doc.id).notes)
      .map((doc) => ({
        document: doc.label,
        note: getDocumentStatus(doc.id).notes,
      })),
  };

  downloadBlob(
    new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }),
    `advisor-package-${state.taxYear}.json`,
  );
}

function saveYearSnapshot() {
  const snapshot = {
    taxYear: state.taxYear,
    firstName: state.firstName,
    lastName: state.lastName,
    city: state.city,
    maritalStatus: state.maritalStatus,
    jointFiling: state.jointFiling,
    childrenCount: toNumber(state.childrenCount),
    hasChildren: state.hasChildren,
    hasSpouse: state.hasSpouse,
    spouseFirstName: state.spouseFirstName,
    spouseLastName: state.spouseLastName,
    recurringFlags: {
      employmentIncome: state.employmentIncome,
      spouseEmploymentIncome: state.spouseEmploymentIncome,
      capitalIncome: state.capitalIncome,
      spouseCapitalIncome: state.spouseCapitalIncome,
      homeOffice: state.homeOffice,
      donations: state.donations,
      householdServices: state.householdServices,
      childcareCosts: state.childcareCosts,
    },
    savedAt: new Date().toISOString(),
  };

  localStorage.setItem(getSnapshotStorageKey(state.taxYear), JSON.stringify(snapshot));
  renderCarryForwardSummary();
}

async function importBackup(event) {
  const file = event.target.files?.[0];

  if (!file) {
    return;
  }

  try {
    const text = await file.text();
    const parsed = JSON.parse(text);

    if (parsed.state) {
      state = {
        ...defaultState,
        ...parsed.state,
        taxYear: parsed.state.taxYear || state.taxYear,
        documentStatus: parsed.state.documentStatus || {},
      };
      persistState();
      populateForm();
    }

    if (parsed.snapshots) {
      Object.entries(parsed.snapshots).forEach(([key, value]) => {
        localStorage.setItem(key, JSON.stringify(value));
      });
    }

    await render();
  } catch (error) {
    console.error(error);
  } finally {
    importFileInput.value = "";
  }
}

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);

    request.onupgradeneeded = () => {
      const database = request.result;

      if (!database.objectStoreNames.contains(FILE_STORE)) {
        database.createObjectStore(FILE_STORE, { keyPath: "id" });
      }
    };

    request.onsuccess = () => resolve(request.result);
  });
}

function createStore(mode = "readonly") {
  return db.transaction(FILE_STORE, mode).objectStore(FILE_STORE);
}

function saveFileRecord(docId, file, metadata = {}) {
  return saveFileRecordWithMetadata(docId, file, metadata);
}

function deleteFileRecord(fileId) {
  return new Promise((resolve, reject) => {
    const request = createStore("readwrite").delete(fileId);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
  });
}

function listAllFileKeys() {
  return new Promise((resolve, reject) => {
    const request = createStore().getAllKeys();
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result || []);
  });
}

function getFileRecord(fileId) {
  return new Promise((resolve, reject) => {
    const request = createStore().get(fileId);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
}

async function openStoredFile(fileId) {
  const record = await getFileRecord(fileId);

  if (!record?.blob) {
    return;
  }

  const url = URL.createObjectURL(record.blob);
  window.open(url, "_blank", "noopener,noreferrer");
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

async function saveFileRecordWithMetadata(docId, file, metadata = {}) {
  const id = `${state.taxYear}:${docId}:${crypto.randomUUID()}`;
  const pdfSummary = await getPdfSummaryForFile(file);
  const record = {
    id,
    docId,
    taxYear: state.taxYear,
    name: file.name,
    type: file.type,
    size: file.size,
    blob: file,
    addedAt: new Date().toISOString(),
    source: metadata.source || "local-upload",
    externalId: metadata.externalId || "",
    requirementKey: metadata.requirementKey || "primary",
    requirementLabel: metadata.requirementLabel || "Primary document",
    pdfSummary,
  };

  return new Promise((resolve, reject) => {
    const request = createStore("readwrite").put(record);
    request.onerror = () => reject(request.error);
    request.onsuccess = () =>
      resolve({
        id,
        name: file.name,
        type: file.type,
        size: file.size,
        sizeLabel: formatFileSize(file.size),
        addedAt: record.addedAt,
        source: record.source,
        externalId: record.externalId,
        requirementKey: record.requirementKey,
        requirementLabel: record.requirementLabel,
        pdfSummary: record.pdfSummary,
      });
  });
}

async function getPdfSummaryForFile(file) {
  if (!isPdfLikeFile(file)) {
    return null;
  }

  try {
    const pdfjsLib = await loadPdfJsModule();
    const arrayBuffer = await file.arrayBuffer();
    return await parsePdfArrayBufferWithLibrary(arrayBuffer, pdfjsLib);
  } catch (error) {
    return {
      status: "error",
      pageCount: 0,
      textPreview: "",
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

function formatFileSize(bytes) {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${Math.round(bytes / 1024)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function calculateRefundEstimate() {
  const gross = toNumber(state.annualGrossSalary);
  const withheld = toNumber(state.incomeTaxWithheld);

  if (!gross || !withheld) {
    return 0;
  }

  const work = toNumber(state.extraWorkExpenses);
  const other = toNumber(state.otherDeductions);
  const childcare = toNumber(state.childcareAmount);
  const household = toNumber(state.householdAmount);
  const marginalRate = guessMarginalRate(gross);
  const deductionBenefit = (work + other) * marginalRate;
  const childcareBenefit = Math.min(childcare * 0.6667, 4000) * marginalRate;
  const householdBenefit = Math.min(household * 0.2, 1200);

  return Math.max(0, Math.min(withheld, deductionBenefit + childcareBenefit + householdBenefit));
}

function guessMarginalRate(gross) {
  if (gross < 15000) {
    return 0.14;
  }

  if (gross < 30000) {
    return 0.22;
  }

  if (gross < 65000) {
    return 0.32;
  }

  if (gross < 280000) {
    return 0.42;
  }

  return 0.45;
}

function toNumber(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function formatCurrency(value) {
  return new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatPdfSummary(pdfSummary) {
  if (!pdfSummary) {
    return "";
  }

  if (pdfSummary.status === "parsed") {
    const preview = pdfSummary.textPreview ? ` Preview: ${pdfSummary.textPreview}` : "";
    return `PDF parsed (${pdfSummary.pageCount} page${pdfSummary.pageCount === 1 ? "" : "s"}).${preview}`;
  }

  if (pdfSummary.status === "error") {
    return `PDF parse failed: ${pdfSummary.error}`;
  }

  return "";
}

function labelMaritalStatus(value) {
  if (value === "married") {
    return "Married / civil partnership";
  }

  if (value === "separated") {
    return "Separated";
  }

  return "Single";
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

async function ensureGoogleDriveAccessToken() {
  validateGoogleDriveConfig();
  await Promise.all([waitForGoogleApiLibrary(), waitForGoogleIdentityLibrary()]);
  await loadGooglePickerApi();

  if (!googleTokenClient) {
    googleTokenClient = google.accounts.oauth2.initTokenClient({
      client_id: state.googleDriveClientId.trim(),
      scope: "https://www.googleapis.com/auth/drive.readonly",
      callback: () => {},
    });
  }

  return new Promise((resolve, reject) => {
    googleTokenClient.callback = (response) => {
      if (response?.error) {
        reject(new Error(response.error));
        return;
      }

      googleAccessToken = response.access_token;
      renderGoogleDriveStatus();
      resolve(googleAccessToken);
    };

    googleTokenClient.requestAccessToken({
      prompt: googleAccessToken ? "" : "consent",
    });
  });
}

function validateGoogleDriveConfig() {
  if (!state.googleDriveApiKey || !state.googleDriveClientId || !state.googleDriveAppId) {
    throw new Error("Google Drive settings are incomplete.");
  }
}

function waitForGoogleApiLibrary() {
  return waitForCondition(() => window.gapi?.load, "Google API library did not load.");
}

function waitForGoogleIdentityLibrary() {
  return waitForCondition(
    () => window.google?.accounts?.oauth2?.initTokenClient,
    "Google Identity Services did not load.",
  );
}

function waitForCondition(check, errorMessage, timeoutMs = 10000) {
  return new Promise((resolve, reject) => {
    const start = Date.now();
    const interval = window.setInterval(() => {
      if (check()) {
        window.clearInterval(interval);
        resolve();
        return;
      }

      if (Date.now() - start > timeoutMs) {
        window.clearInterval(interval);
        reject(new Error(errorMessage));
      }
    }, 100);
  });
}

function loadGooglePickerApi() {
  return new Promise((resolve) => {
    gapi.load("picker", { callback: resolve });
  });
}

function openGooglePicker(accessToken) {
  return new Promise((resolve, reject) => {
    const view = new google.picker.DocsView(google.picker.ViewId.DOCS)
      .setIncludeFolders(true)
      .setSelectFolderEnabled(false);

    const picker = new google.picker.PickerBuilder()
      .setAppId(state.googleDriveAppId.trim())
      .setDeveloperKey(state.googleDriveApiKey.trim())
      .setOAuthToken(accessToken)
      .addView(view)
      .enableFeature(google.picker.Feature.MULTISELECT_ENABLED)
      .setCallback((data) => {
        if (data.action === google.picker.Action.PICKED) {
          resolve(data.docs || []);
          return;
        }

        if (data.action === google.picker.Action.CANCEL) {
          resolve([]);
        }
      })
      .build();

    if (!picker) {
      reject(new Error("Google Picker could not be created."));
      return;
    }

    picker.setVisible(true);
  });
}

async function downloadGoogleDriveDocument(pickedDoc, accessToken) {
  const fileId = pickedDoc[google.picker.Document.ID];
  const originalName = pickedDoc[google.picker.Document.NAME] || "drive-file";
  const mimeType =
    pickedDoc[google.picker.Document.MIME_TYPE] || "application/octet-stream";

  let response;
  let filename = originalName;
  let outputType = mimeType;

  if (mimeType.startsWith("application/vnd.google-apps.")) {
    response = await fetch(
      `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}/export?mimeType=${encodeURIComponent("application/pdf")}`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
    );
    filename = ensureFileExtension(originalName, ".pdf");
    outputType = "application/pdf";
  } else {
    response = await fetch(
      `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?alt=media`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
    );
  }

  if (!response.ok) {
    throw new Error(`Google Drive download failed with status ${response.status}.`);
  }

  const blob = await response.blob();
  const file = new File([blob], filename, {
    type: outputType || blob.type || "application/octet-stream",
  });

  return {
    file,
    externalId: fileId,
  };
}

function ensureFileExtension(filename, extension) {
  return filename.toLowerCase().endsWith(extension) ? filename : `${filename}${extension}`;
}

async function loadPdfJsModule() {
  if (!pdfjsModulePromise) {
    pdfjsModulePromise = import(PDFJS_MODULE_URL).then((module) => {
      if (module.GlobalWorkerOptions) {
        module.GlobalWorkerOptions.workerSrc = PDFJS_WORKER_URL;
      }

      return module;
    });
  }

  return pdfjsModulePromise;
}

function isPdfLikeFile(file) {
  const name = file?.name || "";
  const type = file?.type || "";
  return type === "application/pdf" || name.toLowerCase().endsWith(".pdf");
}

async function parsePdfArrayBufferWithLibrary(arrayBuffer, pdfjsLib) {
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdf = await loadingTask.promise;
  const pageTexts = [];

  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);
    const textContent = await page.getTextContent();
    const pageText = textContent.items
      .map((item) => ("str" in item ? item.str : ""))
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();

    if (pageText) {
      pageTexts.push(pageText);
    }
  }

  return {
    status: "parsed",
    pageCount: pdf.numPages,
    textPreview: pageTexts.join(" ").slice(0, 500),
    extractedText: pageTexts.join("\n\n").slice(0, 8000),
    error: "",
  };
}

function collectSnapshots() {
  const snapshots = {};

  for (let index = 0; index < localStorage.length; index += 1) {
    const key = localStorage.key(index);

    if (key?.startsWith("germany-tax-helper-snapshot-")) {
      try {
        snapshots[key] = JSON.parse(localStorage.getItem(key));
      } catch (error) {
        snapshots[key] = localStorage.getItem(key);
      }
    }
  }

  return snapshots;
}

function getSnapshotStorageKey(year) {
  return `germany-tax-helper-snapshot-${year}`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

globalThis.__TAX_HELPER_TEST_HOOKS__ = {
  WIZARD_STEPS,
  clampStep,
  getUploadRequirements,
  getFilesForRequirement,
  deriveDocumentDone,
  ensureFileExtension,
  isPdfLikeFile,
  parsePdfArrayBufferWithLibrary,
  formatPdfSummary,
  formatCurrency,
  sourceLinks,
};
