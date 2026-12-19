/**
 * EU AI Act (Regulation (EU) 2024/1689) & European Accessibility Act (Directive (EU) 2019/882)
 * Deterministic Compliance, Fine Exposure & Remediation Cost Engine — v2.0.0
 *
 * Author: RBVIV Systems <290066404+raybv-iv@users.noreply.github.com>
 * Contact: https://github.com/raybv-iv
 * Repository: https://github.com/raybv-iv/eu-ai-act-fee-calculator-pages
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.EuComplianceEngine = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const MILESTONES = [
    {
      id: "prohibited_ai_literacy",
      date: "2025-02-02",
      label: "Prohibited AI Practices (Art. 5) & AI Literacy (Art. 4)",
      track: "Statutory Baseline",
      article: "Art. 113(a)"
    },
    {
      id: "gpai_governance",
      date: "2025-08-02",
      label: "GPAI Model Obligations (Ch. V) & Penalties Framework",
      track: "Statutory Baseline",
      article: "Art. 113(b)"
    },
    {
      id: "general_application_aug2026",
      date: "2026-08-02",
      label: "Statutory General Application: Art. 50 Transparency & Annex III Baseline",
      track: "Statutory Baseline",
      article: "Art. 113"
    },
    {
      id: "omnibus_checkpoint_dec2026",
      date: "2026-12-02",
      label: "Digital Omnibus Harmonized Standards Cut-Off & Sandbox Readiness Gate",
      track: "Digital Omnibus Track",
      article: "Digital Omnibus Package (Dec 2, 2026)"
    },
    {
      id: "annex_i_aug2027",
      date: "2027-08-02",
      label: "Annex I Regulated Product Safety AI & Legacy GPAI Compliance",
      track: "Statutory Baseline",
      article: "Art. 113(c) & Art. 111(3)"
    },
    {
      id: "omnibus_highrisk_dec2027",
      date: "2027-12-02",
      label: "Digital Omnibus Extended Annex III High-Risk Conformity Deadline",
      track: "Digital Omnibus Track",
      article: "Digital Omnibus High-Risk Backstop (Dec 2, 2027)"
    }
  ];

  const RISK_PROFILES = {
    prohibited_art5: {
      code: "prohibited_art5",
      title: "Article 5 Prohibited Practice (Subliminal, Social Scoring, Untargeted Biometric Scraping, Workplace Emotion AI)",
      tier: "Unacceptable / Prohibited",
      fixedCapEur: 35000000,
      turnoverCapPct: 0.07,
      statutoryDeadline: "2025-02-02",
      omnibusDeadline: "2025-02-02",
      baseConformityEur: 0,
      remediationAction: "Immediate decommissioning or architectural feature removal required; prohibited systems cannot be certified."
    },
    annex3_biometrics: {
      code: "annex3_biometrics",
      title: "Annex III §1 — Remote Biometric Identification, Biometric Categorization & Permitted Emotion Recognition",
      tier: "High-Risk (Annex III)",
      fixedCapEur: 15000000,
      turnoverCapPct: 0.03,
      statutoryDeadline: "2026-08-02",
      omnibusDeadline: "2027-12-02",
      baseConformityEur: 68000,
      remediationAction: "Third-party Notified Body conformity assessment (where harmonized standards not applied in full), Art. 17 QMS, Annex IV tech file, Art. 27 FRIA, Art. 49 EU database registration."
    },
    annex3_employment_hr: {
      code: "annex3_employment_hr",
      title: "Annex III §4 — Recruitment, CV Screening, Task Allocation & Worker Performance Monitoring",
      tier: "High-Risk (Annex III)",
      fixedCapEur: 15000000,
      turnoverCapPct: 0.03,
      statutoryDeadline: "2026-08-02",
      omnibusDeadline: "2027-12-02",
      baseConformityEur: 46000,
      remediationAction: "Internal control conformity (Annex VI), bias/dataset governance (Art. 10), human oversight logs (Art. 14), works-council notification (Art. 26(7))."
    },
    annex3_credit_insurance_essential: {
      code: "annex3_credit_insurance_essential",
      title: "Annex III §5 — Creditworthiness Scoring, Life/Health Insurance Pricing & Essential Public Benefits",
      tier: "High-Risk (Annex III)",
      fixedCapEur: 15000000,
      turnoverCapPct: 0.03,
      statutoryDeadline: "2026-08-02",
      omnibusDeadline: "2027-12-02",
      baseConformityEur: 54000,
      remediationAction: "Fundamental Rights Impact Assessment (Art. 27), right-to-explanation workflow (Art. 86), Annex IV technical documentation & post-market monitoring (Art. 72)."
    },
    annex3_critical_edu_justice: {
      code: "annex3_critical_edu_justice",
      title: "Annex III §§2,3,6,7,8 — Critical Infrastructure, Education Admissions/Proctoring, Law Enforcement, Migration or Justice",
      tier: "High-Risk (Annex III)",
      fixedCapEur: 15000000,
      turnoverCapPct: 0.03,
      statutoryDeadline: "2026-08-02",
      omnibusDeadline: "2027-12-02",
      baseConformityEur: 62000,
      remediationAction: "Full QMS (Art. 17), automatic event logging (Art. 12), cybersecurity resilience testing (Art. 15), Art. 49 EU database registration."
    },
    gpai_model: {
      code: "gpai_model",
      title: "Chapter V General-Purpose AI Model (Art. 53 Standard / Art. 55 Systemic Risk > 10^25 FLOPs)",
      tier: "GPAI Model Provider",
      fixedCapEur: 15000000,
      turnoverCapPct: 0.03,
      statutoryDeadline: "2025-08-02",
      omnibusDeadline: "2027-08-02",
      baseConformityEur: 58000,
      remediationAction: "Annex XI/XII model documentation, EU copyright DSM opt-out policy, public training data summary template, adversarial red-teaming (Art. 55)."
    },
    art50_transparency: {
      code: "art50_transparency",
      title: "Article 50 Transparency System (Customer Chatbots, Synthetic Audio/Image/Video/Text Watermarking, Deepfakes)",
      tier: "Transparency Risk (Article 50)",
      fixedCapEur: 15000000,
      turnoverCapPct: 0.03,
      statutoryDeadline: "2026-08-02",
      omnibusDeadline: "2026-12-02",
      baseConformityEur: 14500,
      remediationAction: "Clear human-interaction disclosure banner, machine-readable C2PA/IPTC provenance watermarking on synthetic outputs, deepfake editorial labeling."
    },
    misleading_info_art99_5: {
      code: "misleading_info_art99_5",
      title: "Minimal-Risk AI with Notified Body / Market Surveillance Information Filing Exposure (Art. 99(5))",
      tier: "Minimal Risk (Audit Filing Duty Only)",
      fixedCapEur: 7500000,
      turnoverCapPct: 0.01,
      statutoryDeadline: "2026-08-02",
      omnibusDeadline: "2026-12-02",
      baseConformityEur: 4500,
      remediationAction: "Maintain Art. 4 staff AI literacy records and accurate voluntary code-of-conduct / authority response files."
    }
  };

  const EAA_JURISDICTIONS = {
    germany_bfsg: {
      code: "germany_bfsg",
      name: "Germany — Barrierefreiheitsstärkungsgesetz (BFSG)",
      maxStatutoryFineEur: 100000,
      salesSuspensionRisk: "High (Market Surveillance Authority order to suspend non-conforming e-commerce checkout)",
      standard: "EN 301 549 v3.2.1 / WCAG 2.1 AA (WCAG 2.2 AA recommended)"
    },
    france_rgaa: {
      code: "france_rgaa",
      name: "France — EAA Transposition / RGAA & DGCCRF Enforcement",
      maxStatutoryFineEur: 250000,
      salesSuspensionRisk: "High (Per-service administrative fine + recurring non-publication penalty)",
      standard: "EN 301 549 / RGAA 4.1.2"
    },
    spain_ireland_strict: {
      code: "spain_ireland_strict",
      name: "Spain / Ireland — Severe Infringement Tier (Law 11/2023 & S.I. No. 636/2023)",
      maxStatutoryFineEur: 600000,
      salesSuspensionRisk: "Severe (Up to €600k Spain severe sanctions; Ireland summary/indictment penalties)",
      standard: "EN 301 549 / UNE-EN 301549"
    },
    italy_agid: {
      code: "italy_agid",
      name: "Italy — Stanca Law / AgID Large-Enterprise Turnover Rule",
      maxStatutoryFineEur: 500000,
      salesSuspensionRisk: "Severe (Up to 5% of turnover for large regulated digital service providers)",
      standard: "EN 301 549 / AgID Guidelines"
    }
  };

  function parseIsoDateUTC(isoStr) {
    const parts = String(isoStr).split("-").map(Number);
    return Date.UTC(parts[0], parts[1] - 1, parts[2]);
  }

  function daysBetween(fromIso, toIso) {
    const msPerDay = 86400000;
    return Math.round((parseIsoDateUTC(toIso) - parseIsoDateUTC(fromIso)) / msPerDay);
  }

  /**
   * Calculates EU AI Act Fine Exposure, Conformity Cost & Timeline Status
   */
  function calculateEuAiAct(input) {
    const turnoverEur = Math.max(0, Number(input.turnoverEur) || 0);
    const eurToUsd = Math.max(0.5, Number(input.eurToUsd) || 1.08);
    const isSme = Boolean(input.isSme);
    const systemCount = Math.max(1, Math.round(Number(input.systemCount) || 1));
    const operatorRole = input.operatorRole || "provider";
    const useOmnibusTrack = input.timelineTrack !== "statutory_only";
    const referenceDate = input.referenceDate || "2026-12-17";
    const profile = RISK_PROFILES[input.riskProfile] || RISK_PROFILES.annex3_employment_hr;

    const turnoverFineEur = turnoverEur * profile.turnoverCapPct;
    // Art. 99(6): For SMEs (including startups), fine cap is whichever is LOWER;
    // for non-SME Enterprises, fine cap is whichever is HIGHER.
    const maxFineEur = isSme
      ? Math.min(profile.fixedCapEur, turnoverFineEur)
      : Math.max(profile.fixedCapEur, turnoverFineEur);
    const maxFineUsd = Math.round(maxFineEur * eurToUsd);

    const roleMultiplier =
      operatorRole === "provider"
        ? 1.0
        : operatorRole === "product_manufacturer"
        ? 1.15
        : operatorRole === "deployer"
        ? 0.42
        : 0.35; // importer/distributor

    const smeDiscountFactor = isSme ? 0.65 : 1.0; // Art. 62 SME proportionate conformity fee relief
    const scaleFactor = 1 + (systemCount - 1) * 0.45;
    const estimatedConformityEur = Math.round(
      profile.baseConformityEur * roleMultiplier * smeDiscountFactor * scaleFactor
    );
    const estimatedConformityUsd = Math.round(estimatedConformityEur * eurToUsd);

    const applicableDeadline = useOmnibusTrack
      ? profile.omnibusDeadline
      : profile.statutoryDeadline;
    const daysToDeadline = daysBetween(referenceDate, applicableDeadline);

    const timelineAudit = MILESTONES.map((m) => {
      const deltaDays = daysBetween(referenceDate, m.date);
      return {
        ...m,
        deltaDays,
        status: deltaDays < 0 ? "ACTIVE_ENFORCEMENT" : deltaDays <= 90 ? "URGENT_WINDOW" : "UPCOMING"
      };
    });

    const fineToConformityRatio =
      estimatedConformityEur > 0
        ? Number((maxFineEur / estimatedConformityEur).toFixed(1))
        : null;

    return {
      referenceDate,
      profile,
      isSme,
      operatorRole,
      systemCount,
      turnoverEur,
      eurToUsd,
      fixedCapEur: profile.fixedCapEur,
      turnoverCapPct: profile.turnoverCapPct,
      turnoverFineEur: Math.round(turnoverFineEur),
      governingRule: isSme
        ? "Article 99(6) SME/Startup Cap (LOWER of fixed EUR cap or global turnover %)"
        : "Article 99(3)-(5) Enterprise Cap (HIGHER of fixed EUR cap or global turnover %)",
      maxFineEur: Math.round(maxFineEur),
      maxFineUsd,
      estimatedConformityEur,
      estimatedConformityUsd,
      fineToConformityRatio,
      applicableDeadline,
      daysToDeadline,
      deadlineStatus:
        daysToDeadline < 0
          ? `ACTIVE (${Math.abs(daysToDeadline)} days past ${applicableDeadline})`
          : `${daysToDeadline} days remaining until ${applicableDeadline}`,
      timelineAudit
    };
  }

  /**
   * Calculates European Accessibility Act (Directive 2019/882) Remediation Cost Comparison
   */
  function calculateEaaRemediation(input) {
    const templateCount = Math.max(1, Math.round(Number(input.templateCount) || 12));
    const violationCount = Math.max(1, Math.round(Number(input.violationCount) || 45));
    const devHourlyUsd = Math.max(25, Number(input.devHourlyUsd) || 135);
    const employeeCount = Math.max(1, Math.round(Number(input.employeeCount) || 28));
    const annualTurnoverEur = Math.max(0, Number(input.annualTurnoverEur) || 6500000);
    const eurToUsd = Math.max(0.5, Number(input.eurToUsd) || 1.08);
    const jurisdiction =
      EAA_JURISDICTIONS[input.jurisdiction] || EAA_JURISDICTIONS.germany_bfsg;

    // Art. 4(5) Microenterprise service exemption: < 10 staff AND <= €2,000,000 turnover
    const isMicroenterpriseExempt =
      employeeCount < 10 && annualTurnoverEur <= 2000000;

    // Option 1: Traditional Manual Accessibility Agency ($3,560 base storefront audit up to $10,000+ enterprise)
    const agencyAuditFeeUsd = Math.min(
      18000,
      Math.max(3560, 3560 + Math.max(0, templateCount - 6) * 460)
    );
    const manualRemediationHours = Number((violationCount * 1.65).toFixed(1));
    const manualEngCostUsd = Math.round(manualRemediationHours * devHourlyUsd);
    const agencyRevalidationUsd = Math.round(agencyAuditFeeUsd * 0.35);
    const agencyTotalYear1Usd =
      agencyAuditFeeUsd + manualEngCostUsd + agencyRevalidationUsd;

    // Option 2: Third-party JS Overlay Widget (Non-compliant DOM status)
    const overlaySubscriptionUsd = templateCount > 25 ? 1490 : 490;
    const overlayResidualRiskPct = 100; // Leaves underlying DOM defects unpatched

    // Option 3: Automated AST / GitHub PR Fixer + CI Regression Gate (RBVIV Systems workflow)
    const automatedPlatformUsd = Math.min(
      2400,
      Math.max(390, 390 + Math.max(0, templateCount - 8) * 55)
    );
    const reviewHours = Number((violationCount * 0.22).toFixed(1));
    const automatedEngReviewUsd = Math.round(reviewHours * devHourlyUsd);
    const automatedTotalYear1Usd = automatedPlatformUsd + automatedEngReviewUsd;

    const netSavingsVsAgencyUsd = agencyTotalYear1Usd - automatedTotalYear1Usd;
    const savingsPct =
      agencyTotalYear1Usd > 0
        ? Number(((netSavingsVsAgencyUsd / agencyTotalYear1Usd) * 100).toFixed(1))
        : 0;
    const engineeringHoursSaved = Number(
      (manualRemediationHours - reviewHours).toFixed(1)
    );
    const maxStatutoryFineUsd = Math.round(
      jurisdiction.maxStatutoryFineEur * eurToUsd
    );

    return {
      templateCount,
      violationCount,
      devHourlyUsd,
      employeeCount,
      annualTurnoverEur,
      isMicroenterpriseExempt,
      exemptionNote: isMicroenterpriseExempt
        ? "Qualifies for Directive (EU) 2019/882 Art. 4(5) service microenterprise exemption (<10 staff and <=€2M turnover), though voluntary EN 301 549 conformance remains B2B procurement best practice."
        : "In-scope under Directive (EU) 2019/882 (active enforcement since June 28, 2025). Storefront, checkout, auth, and support flows require EN 301 549 / WCAG 2.1 AA conformance.",
      jurisdiction,
      maxStatutoryFineUsd,
      agency: {
        auditFeeUsd: agencyAuditFeeUsd,
        remediationHours: manualRemediationHours,
        engCostUsd: manualEngCostUsd,
        revalidationUsd: agencyRevalidationUsd,
        totalYear1Usd: agencyTotalYear1Usd
      },
      overlay: {
        subscriptionUsd: overlaySubscriptionUsd,
        residualRiskPct: overlayResidualRiskPct,
        compliant: false
      },
      automatedPrFixer: {
        platformUsd: automatedPlatformUsd,
        reviewHours,
        engReviewUsd: automatedEngReviewUsd,
        totalYear1Usd: automatedTotalYear1Usd,
        compliant: true
      },
      netSavingsVsAgencyUsd,
      savingsPct,
      engineeringHoursSaved
    };
  }

  /**
   * Generates Board-Ready Markdown Audit Memo
   */
  function generateAuditMemoMarkdown(aiResult, eaaResult) {
    const fmtEur = (n) => "€" + Number(n).toLocaleString("en-US");
    const fmtUsd = (n) => "$" + Number(n).toLocaleString("en-US");

    return [
      "# BOARD & GENERAL COUNSEL REGULATORY AUDIT MEMO",
      `**Prepared via:** RBVIV Systems — EU AI Act & EAA Compliance Engine v2.0.0`,
      `**Audit Date:** ${aiResult.referenceDate} | **Contact:** https://github.com/raybv-iv`,
      `**Canonical Calculator:** https://raybv-iv.github.io/eu-ai-act-fee-calculator-pages/`,
      "",
      "## 1. Executive Exposure Summary",
      `- **Entity Classification:** ${aiResult.isSme ? "SME / Startup (Art. 99(6) Lower-Cap Protection)" : "Enterprise (Art. 99 Higher-Cap Rule)"} — Global Turnover: ${fmtEur(aiResult.turnoverEur)}`,
      `- **Primary AI System Classification:** ${aiResult.profile.title}`,
      `- **Operator Role & System Count:** ${aiResult.operatorRole.toUpperCase()} (${aiResult.systemCount} in-scope system(s))`,
      `- **Maximum EU AI Act Administrative Fine Cap:** **${fmtEur(aiResult.maxFineEur)}** (${fmtUsd(aiResult.maxFineUsd)})`,
      `- **Estimated EU AI Act Conformity Budget:** **${fmtEur(aiResult.estimatedConformityEur)}** (${fmtUsd(aiResult.estimatedConformityUsd)})`,
      `- **Applicable Conformity Deadline:** **${aiResult.applicableDeadline}** (${aiResult.deadlineStatus})`,
      `- **EAA (Directive 2019/882) Jurisdiction:** ${eaaResult.jurisdiction.name} (Statutory Fine Ceiling: ${fmtEur(eaaResult.jurisdiction.maxStatutoryFineEur)} / ${fmtUsd(eaaResult.maxStatutoryFineUsd)})`,
      `- **EAA Year-1 Remediation Strategy Savings:** **${fmtUsd(eaaResult.netSavingsVsAgencyUsd)} saved (${eaaResult.savingsPct}%)** & **${eaaResult.engineeringHoursSaved} engineering hours recovered** via Automated PR Fixer vs. Manual Agency Retainer`,
      "",
      "## 2. EU AI Act (Regulation (EU) 2024/1689) Milestone Audit",
      "| Milestone Date | Regulatory Track | Obligation | Days vs. Audit Date | Status |",
      "| :--- | :--- | :--- | ---: | :--- |",
      ...aiResult.timelineAudit.map(
        (m) =>
          `| ${m.date} | ${m.track} | ${m.label} (${m.article}) | ${m.deltaDays} | ${m.status} |`
      ),
      "",
      "### Required Conformity & Technical File Action",
      `- ${aiResult.profile.remediationAction}`,
      "",
      "## 3. European Accessibility Act (Directive 2019/882) Cost Comparison",
      `- **Scope Determination:** ${eaaResult.exemptionNote}`,
      "",
      "| Remediation Option | Audit / License Fee | Engineering Cost | Re-Audit Fee | Year-1 Total | EN 301 549 DOM Compliant |",
      "| :--- | ---: | ---: | ---: | ---: | :--- |",
      `| Manual Accessibility Agency | ${fmtUsd(eaaResult.agency.auditFeeUsd)} | ${fmtUsd(eaaResult.agency.engCostUsd)} (${eaaResult.agency.remediationHours}h) | ${fmtUsd(eaaResult.agency.revalidationUsd)} | ${fmtUsd(eaaResult.agency.totalYear1Usd)} | Yes (Point-in-time) |`,
      `| Third-Party JS Overlay Widget | ${fmtUsd(eaaResult.overlay.subscriptionUsd)} | $0 | $0 | ${fmtUsd(eaaResult.overlay.subscriptionUsd)} | **NO (100% DOM Risk)** |`,
      `| Automated DOM AST / PR Fixer + CI Gate | ${fmtUsd(eaaResult.automatedPrFixer.platformUsd)} | ${fmtUsd(eaaResult.automatedPrFixer.engReviewUsd)} (${eaaResult.automatedPrFixer.reviewHours}h) | $0 (CI Automated) | **${fmtUsd(eaaResult.automatedPrFixer.totalYear1Usd)}** | **Yes (Continuous CI)** |`,
      "",
      "## 4. Grounded Regulatory Data & Verification Infrastructure (RBVIV Systems)",
      "- **x402 Base USDC Regulatory MCP Endpoint:** https://x402-edgar-fda-mcp.rbviv-x402.workers.dev",
      "- **Apify Store SEC EDGAR & openFDA MCP Actor:** https://apify.com/rbviv-systems/sec-edgar-openfda-mcp",
      "- **Hugging Face Grounded Regulatory Eval Benchmark:** https://huggingface.co/datasets/RBVIV/sec-fda-grounded-eval-benchmark",
      "- **Studio GitHub Organization:** https://github.com/raybv-iv",
      ""
    ].join("\n");
  }

  /**
   * Generates Deterministic CSV Line-Item Compliance Schedule
   */
  function generateAuditCsv(aiResult, eaaResult) {
    const rows = [
      ["Category", "Metric", "Value_EUR", "Value_USD", "Deadline_Or_Rule", "Notes"],
      [
        "EU_AI_Act",
        "Global_Annual_Turnover",
        aiResult.turnoverEur,
        Math.round(aiResult.turnoverEur * aiResult.eurToUsd),
        aiResult.governingRule,
        aiResult.isSme ? "SME_Startup" : "Enterprise"
      ],
      [
        "EU_AI_Act",
        "Max_Statutory_Fine_Exposure",
        aiResult.maxFineEur,
        aiResult.maxFineUsd,
        aiResult.applicableDeadline,
        aiResult.profile.tier
      ],
      [
        "EU_AI_Act",
        "Estimated_Conformity_Cost",
        aiResult.estimatedConformityEur,
        aiResult.estimatedConformityUsd,
        aiResult.operatorRole,
        `${aiResult.systemCount}_systems`
      ],
      [
        "EAA_2019_882",
        "Jurisdiction_Max_Fine",
        eaaResult.jurisdiction.maxStatutoryFineEur,
        eaaResult.maxStatutoryFineUsd,
        "2025-06-28",
        eaaResult.jurisdiction.code
      ],
      [
        "EAA_2019_882",
        "Manual_Agency_Year1_Total",
        Math.round(eaaResult.agency.totalYear1Usd / aiResult.eurToUsd),
        eaaResult.agency.totalYear1Usd,
        "EN_301_549",
        `${eaaResult.agency.remediationHours}_eng_hours`
      ],
      [
        "EAA_2019_882",
        "Automated_PR_Fixer_Year1_Total",
        Math.round(eaaResult.automatedPrFixer.totalYear1Usd / aiResult.eurToUsd),
        eaaResult.automatedPrFixer.totalYear1Usd,
        "EN_301_549_CI",
        `${eaaResult.automatedPrFixer.reviewHours}_review_hours`
      ],
      [
        "EAA_2019_882",
        "Net_Year1_Remediation_Savings",
        Math.round(eaaResult.netSavingsVsAgencyUsd / aiResult.eurToUsd),
        eaaResult.netSavingsVsAgencyUsd,
        `${eaaResult.savingsPct}%_saved`,
        `${eaaResult.engineeringHoursSaved}_hours_saved`
      ]
    ];
    return rows
      .map((r) =>
        r
          .map((cell) => {
            const s = String(cell ?? "");
            return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
          })
          .join(",")
      )
      .join("\n");
  }

  return {
    MILESTONES,
    RISK_PROFILES,
    EAA_JURISDICTIONS,
    daysBetween,
    calculateEuAiAct,
    calculateEaaRemediation,
    generateAuditMemoMarkdown,
    generateAuditCsv
  };
});
