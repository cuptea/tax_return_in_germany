import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const projectRoot = "/Users/narisu.tao/workspace/tax_return_in_germany";
const indexHtml = fs.readFileSync(path.join(projectRoot, "index.html"), "utf8");
const readme = fs.readFileSync(path.join(projectRoot, "README.md"), "utf8");
const appJs = fs.readFileSync(path.join(projectRoot, "app.js"), "utf8");

function getAppHooks() {
  const dummyElement = () => ({
    value: "",
    checked: false,
    innerHTML: "",
    textContent: "",
    disabled: false,
    dataset: {},
    classList: { toggle() {}, add() {}, remove() {} },
    style: {},
    append() {},
    appendChild() {},
    addEventListener() {},
    setAttribute() {},
    querySelector() {
      return dummyElement();
    },
    querySelectorAll() {
      return [];
    },
  });

  const context = {
    console,
    URL,
    Blob,
    File,
    Intl,
    setTimeout,
    clearTimeout,
    crypto: { randomUUID: () => "test-uuid" },
    __TAX_HELPER_TEST_MODE__: true,
    window: {
      setInterval,
      clearInterval,
    },
    document: {
      querySelector() {
        return dummyElement();
      },
      querySelectorAll() {
        return [];
      },
      createElement() {
        return dummyElement();
      },
    },
    localStorage: {
      getItem() {
        return null;
      },
      setItem() {},
      removeItem() {},
      key() {
        return null;
      },
      get length() {
        return 0;
      },
    },
    indexedDB: {},
    fetch: async () => ({ ok: true, blob: async () => new Blob([]) }),
  };

  context.globalThis = context;
  vm.createContext(context);
  vm.runInContext(appJs, context, { filename: "app.js" });
  return context.__TAX_HELPER_TEST_HOOKS__;
}

test("index.html local resource links point to real files", () => {
  const localRefs = [...indexHtml.matchAll(/(?:href|src)="(\.\/[^"]+)"/g)].map((match) => match[1]);

  assert.ok(localRefs.length >= 1);

  for (const ref of localRefs) {
    const resolved = path.join(projectRoot, ref.replace("./", ""));
    assert.ok(fs.existsSync(resolved), `Missing local resource: ${ref}`);
  }
});

test("external URLs in index.html and README are valid https links", () => {
  const urls = [
    ...[...indexHtml.matchAll(/(?:href|src)="(https:[^"]+)"/g)].map((match) => match[1]),
    ...[...readme.matchAll(/`(https:[^`]+)`/g)].map((match) => match[1]),
  ];

  assert.ok(urls.length >= 5);

  for (const rawUrl of urls) {
    const parsed = new URL(rawUrl);
    assert.equal(parsed.protocol, "https:");
    assert.ok(parsed.hostname.length > 0);
  }
});

test("wizard structure exposes five guided steps", () => {
  const stepButtons = [...indexHtml.matchAll(/data-step-target="(\d+)"/g)].map((match) =>
    Number(match[1]),
  );
  const panels = [...indexHtml.matchAll(/data-wizard-step="(\d+)"/g)].map((match) =>
    Number(match[1]),
  );

  assert.deepEqual(stepButtons, [0, 1, 2, 3, 4]);
  assert.deepEqual([...new Set(panels)].sort((a, b) => a - b), [0, 1, 2, 3, 4]);
  assert.match(indexHtml, /pdf-diagnostics-input/);
  assert.match(indexHtml, /PDF parser test bench/);
  assert.match(indexHtml, /elster-self-guide/);
  assert.match(indexHtml, /Registration and certificate login help/);
});

test("generic multi-file upload input is removed in favor of named slots", () => {
  assert.ok(!indexHtml.includes('class="document-file"'));
  assert.ok(indexHtml.includes('class="document-upload-slots"'));
  assert.ok(appJs.includes("Rental contract"));
  assert.ok(appJs.includes("Import from Google Drive"));
});

test("app logic helpers behave as expected", () => {
  const hooks = getAppHooks();

  assert.equal(hooks.WIZARD_STEPS.length, 5);
  assert.equal(hooks.clampStep(-3), 0);
  assert.equal(hooks.clampStep(99), 4);
  assert.equal(hooks.ensureFileExtension("notice", ".pdf"), "notice.pdf");
  assert.ok(hooks.sourceLinks.some((url) => url.includes("help_registrierung")));
  assert.ok(hooks.sourceLinks.some((url) => url.includes("help_bescheiddaten")));
  assert.equal(hooks.ensureFileExtension("notice.pdf", ".pdf"), "notice.pdf");

  const defaultRequirements = hooks.getUploadRequirements({ label: "Some doc" });
  assert.deepEqual(JSON.parse(JSON.stringify(defaultRequirements)), [
    { key: "primary", label: "Some doc document", required: true },
  ]);

  const slotDoc = {
    uploadRequirements: [
      { key: "contract", label: "Rental contract", required: true },
      { key: "interest", label: "Loan interest", required: false },
    ],
  };

  assert.equal(
    hooks.deriveDocumentDone(slotDoc, {
      files: [{ requirementKey: "contract" }],
      manualData: {},
      done: false,
    }),
    true,
  );

  assert.equal(
    hooks.deriveDocumentDone(slotDoc, {
      files: [],
      manualData: {},
      done: false,
    }),
    false,
  );

  const manualDoc = {
    manualFields: [{ key: "iban", label: "IBAN" }],
  };

  assert.equal(
    hooks.deriveDocumentDone(manualDoc, {
      files: [],
      manualData: { iban: "DE123" },
      done: false,
    }),
    true,
  );
});

test("pdf parser helpers recognize pdf files and extract text with a mocked pdfjs library", async () => {
  const hooks = getAppHooks();

  assert.equal(hooks.isPdfLikeFile({ name: "tax-doc.pdf", type: "" }), true);
  assert.equal(hooks.isPdfLikeFile({ name: "scan.bin", type: "application/pdf" }), true);
  assert.equal(hooks.isPdfLikeFile({ name: "notes.txt", type: "text/plain" }), false);

  const fakePdfjsLib = {
    getDocument() {
      return {
        promise: Promise.resolve({
          numPages: 2,
          async getPage(pageNumber) {
            return {
              async getTextContent() {
                return {
                  items:
                    pageNumber === 1
                      ? [{ str: "Lohnsteuerbescheinigung" }, { str: "2025" }]
                      : [{ str: "Bruttoarbeitslohn" }, { str: "65000" }],
                };
              },
            };
          },
        }),
      };
    },
  };

  const summary = await hooks.parsePdfArrayBufferWithLibrary(new ArrayBuffer(8), fakePdfjsLib);

  assert.equal(summary.status, "parsed");
  assert.equal(summary.pageCount, 2);
  assert.match(summary.textPreview, /Lohnsteuerbescheinigung/);
  assert.match(summary.textPreview, /Bruttoarbeitslohn/);
  assert.match(summary.extractedText, /65000/);
  assert.match(hooks.formatPdfSummary(summary), /PDF parsed/);
  assert.match(
    hooks.formatPdfSummary({ status: "error", error: "boom", pageCount: 0, textPreview: "" }),
    /PDF parse failed/,
  );
});

test("README documents the local server and Google Drive setup", () => {
  assert.match(readme, /npm start/);
  assert.match(readme, /127\.0\.0\.1:4173/);
  assert.match(readme, /Google Drive import setup/);
  assert.match(readme, /OAuth client ID/);
});
