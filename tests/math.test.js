const test = require("node:test");
const assert = require("node:assert/strict");
const Engine = require("../public/assets/engine.js");

test("EU AI Act Enterprise vs SME Art. 99(6) cap distinction", () => {
  // Enterprise with €1,000,000,000 turnover on Annex III (3% = €30M > €15M fixed) -> HIGHER applies (€30M)
  const entHigh = Engine.calculateEuAiAct({
    turnoverEur: 1000000000,
    isSme: false,
    riskProfile: "annex3_employment_hr",
    referenceDate: "2026-12-17"
  });
  assert.equal(entHigh.maxFineEur, 30000000);

  // Enterprise with €50,000,000 turnover on Annex III (3% = €1.5M < €15M fixed) -> HIGHER applies (€15M)
  const entMid = Engine.calculateEuAiAct({
    turnoverEur: 50000000,
    isSme: false,
    riskProfile: "annex3_employment_hr",
    referenceDate: "2026-12-17"
  });
  assert.equal(entMid.maxFineEur, 15000000);

  // SME/Startup with €10,000,000 turnover on Annex III (3% = €300,000 < €15M fixed) -> LOWER applies (€300,000)
  const sme = Engine.calculateEuAiAct({
    turnoverEur: 10000000,
    isSme: true,
    riskProfile: "annex3_employment_hr",
    referenceDate: "2026-12-17"
  });
  assert.equal(sme.maxFineEur, 300000);
});

test("EU AI Act Art. 5 prohibited practice €35M / 7% calculation", () => {
  const prohibited = Engine.calculateEuAiAct({
    turnoverEur: 800000000,
    isSme: false,
    riskProfile: "prohibited_art5",
    referenceDate: "2026-12-17"
  });
  // 7% of €800M = €56M > €35M
  assert.equal(prohibited.maxFineEur, 56000000);
  assert.equal(prohibited.estimatedConformityEur, 0);
});

test("Conformity timelines relative to December 17, 2026", () => {
  const omnibus = Engine.calculateEuAiAct({
    turnoverEur: 25000000,
    isSme: true,
    riskProfile: "annex3_biometrics",
    timelineTrack: "digital_omnibus",
    referenceDate: "2026-12-17"
  });
  assert.equal(omnibus.applicableDeadline, "2027-12-02");
  assert.equal(omnibus.daysToDeadline, 350);

  const aug2026 = omnibus.timelineAudit.find((m) => m.id === "general_application_aug2026");
  const dec2026 = omnibus.timelineAudit.find((m) => m.id === "omnibus_checkpoint_dec2026");
  assert.equal(aug2026.deltaDays, -137);
  assert.equal(aug2026.status, "ACTIVE_ENFORCEMENT");
  assert.equal(dec2026.deltaDays, -15);
  assert.equal(dec2026.status, "ACTIVE_ENFORCEMENT");
});

test("EAA Directive 2019/882 agency vs automated PR fixer cost & Art. 4(5) microenterprise rule", () => {
  const stdStore = Engine.calculateEaaRemediation({
    templateCount: 14,
    violationCount: 48,
    devHourlyUsd: 135,
    employeeCount: 28,
    annualTurnoverEur: 8500000,
    jurisdiction: "germany_bfsg"
  });
  assert.equal(stdStore.isMicroenterpriseExempt, false);
  assert.ok(stdStore.agency.auditFeeUsd >= 3560 && stdStore.agency.auditFeeUsd <= 10000);
  assert.ok(stdStore.netSavingsVsAgencyUsd > 10000);
  assert.ok(stdStore.savingsPct > 75);
  assert.equal(stdStore.overlay.compliant, false);
  assert.equal(stdStore.automatedPrFixer.compliant, true);

  const micro = Engine.calculateEaaRemediation({
    templateCount: 4,
    violationCount: 12,
    devHourlyUsd: 100,
    employeeCount: 6,
    annualTurnoverEur: 1400000,
    jurisdiction: "germany_bfsg"
  });
  assert.equal(micro.isMicroenterpriseExempt, true);
});

test("Markdown memo and CSV exports contain required regulatory citations and live endpoints", () => {
  const ai = Engine.calculateEuAiAct({ turnoverEur: 85000000, isSme: false, referenceDate: "2026-12-17" });
  const eaa = Engine.calculateEaaRemediation({ templateCount: 14, violationCount: 48 });
  const md = Engine.generateAuditMemoMarkdown(ai, eaa);
  const csv = Engine.generateAuditCsv(ai, eaa);

  assert.match(md, /https:\/\/x402-edgar-fda-mcp\.rbviv-x402\.workers\.dev/);
  assert.match(md, /https:\/\/apify\.com\/rbviv-systems\/sec-edgar-openfda-mcp/);
  assert.match(md, /https:\/\/huggingface\.co\/datasets\/RBVIV\/sec-fda-grounded-eval-benchmark/);
  assert.match(md, /https:\/\/github\.com\/raybv\-iv/);
  assert.ok(csv.split("\n").length === 8);
});
