(function () {
  "use strict";

  const Engine = window.EuComplianceEngine;
  if (!Engine) return;

  const fmtEur = (n) => "€" + Math.round(Number(n) || 0).toLocaleString("en-US");
  const fmtUsd = (n) => "$" + Math.round(Number(n) || 0).toLocaleString("en-US");

  let latestAiResult = null;
  let latestEaaResult = null;

  function activateTab(tabId) {
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      const selected = btn.dataset.tab === tabId;
      btn.setAttribute("aria-selected", selected ? "true" : "false");
    });
    document.querySelectorAll(".tab-panel").forEach((panel) => {
      panel.classList.toggle("active", panel.id === tabId);
    });
    if (history.replaceState) {
      history.replaceState(null, "", "#" + tabId);
    }
  }

  function readInputs() {
    const eurToUsd = parseFloat(document.getElementById("eurToUsd").value) || 1.08;
    const turnoverEur = parseFloat(document.getElementById("turnoverEur").value) || 25000000;
    const isSme = document.getElementById("entityType").value === "sme";

    const aiInput = {
      turnoverEur,
      eurToUsd,
      isSme,
      operatorRole: document.getElementById("operatorRole").value,
      riskProfile: document.getElementById("riskProfile").value,
      systemCount: parseInt(document.getElementById("systemCount").value, 10) || 1,
      timelineTrack: document.getElementById("timelineTrack").value,
      referenceDate: document.getElementById("referenceDate").value || "2026-12-17"
    };

    const eaaInput = {
      templateCount: parseInt(document.getElementById("templateCount").value, 10) || 12,
      violationCount: parseInt(document.getElementById("violationCount").value, 10) || 45,
      devHourlyUsd: parseFloat(document.getElementById("devHourlyUsd").value) || 135,
      employeeCount: parseInt(document.getElementById("employeeCount").value, 10) || 28,
      annualTurnoverEur: parseFloat(document.getElementById("eaaTurnoverEur").value) || turnoverEur,
      jurisdiction: document.getElementById("eaaJurisdiction").value,
      eurToUsd
    };

    return { aiInput, eaaInput };
  }

  function renderAll() {
    const { aiInput, eaaInput } = readInputs();
    latestAiResult = Engine.calculateEuAiAct(aiInput);
    latestEaaResult = Engine.calculateEaaRemediation(eaaInput);

    // Tab 1 KPI updates
    document.getElementById("kpiMaxFineEur").textContent = fmtEur(latestAiResult.maxFineEur);
    document.getElementById("kpiMaxFineSub").textContent =
      `${fmtUsd(latestAiResult.maxFineUsd)} USD • ${latestAiResult.isSme ? "Art. 99(6) SME Lower-Cap" : "Art. 99 Enterprise Higher-Cap"}`;

    document.getElementById("kpiConformityEur").textContent = fmtEur(latestAiResult.estimatedConformityEur);
    document.getElementById("kpiConformitySub").textContent =
      `${fmtUsd(latestAiResult.estimatedConformityUsd)} USD est. (${latestAiResult.systemCount} system(s), ${latestAiResult.operatorRole})`;

    document.getElementById("kpiDeadlineDate").textContent = latestAiResult.applicableDeadline;
    document.getElementById("kpiDeadlineSub").textContent = latestAiResult.deadlineStatus;

    document.getElementById("kpiRiskTier").textContent = latestAiResult.profile.tier;
    document.getElementById("kpiRiskRatio").textContent = latestAiResult.fineToConformityRatio
      ? `${latestAiResult.fineToConformityRatio}x fine-to-conformity multiple`
      : "Prohibited practice — must decommission";

    document.getElementById("aiRemediationCallout").textContent =
      `${latestAiResult.governingRule}. Required Action: ${latestAiResult.profile.remediationAction}`;

    // Dynamic Timeline Table rows
    const timelineTbody = document.getElementById("dynamicTimelineBody");
    timelineTbody.innerHTML = latestAiResult.timelineAudit
      .map((m) => {
        const badgeCls =
          m.status === "ACTIVE_ENFORCEMENT"
            ? "badge-danger"
            : m.status === "URGENT_WINDOW"
            ? "badge-warn"
            : "badge-accent";
        const daysLabel =
          m.deltaDays < 0
            ? `${Math.abs(m.deltaDays)}d elapsed`
            : `${m.deltaDays}d left`;
        return `<tr>
          <td><strong>${m.date}</strong></td>
          <td>${m.track}</td>
          <td>${m.label} <span class="form-hint">${m.article}</span></td>
          <td class="num">${daysLabel}</td>
          <td><span class="badge ${badgeCls}">${m.status.replace("_", " ")}</span></td>
        </tr>`;
      })
      .join("");

    // Tab 2 EAA KPI updates
    document.getElementById("kpiEaaSavings").textContent = fmtUsd(latestEaaResult.netSavingsVsAgencyUsd);
    document.getElementById("kpiEaaSavingsSub").textContent =
      `${latestEaaResult.savingsPct}% saved vs. manual agency (${latestEaaResult.engineeringHoursSaved} eng hrs saved)`;

    document.getElementById("kpiEaaPrCost").textContent = fmtUsd(latestEaaResult.automatedPrFixer.totalYear1Usd);
    document.getElementById("kpiEaaPrSub").textContent =
      `Platform ${fmtUsd(latestEaaResult.automatedPrFixer.platformUsd)} + ${latestEaaResult.automatedPrFixer.reviewHours}h PR review`;

    document.getElementById("kpiEaaAgencyCost").textContent = fmtUsd(latestEaaResult.agency.totalYear1Usd);
    document.getElementById("kpiEaaAgencySub").textContent =
      `Audit ${fmtUsd(latestEaaResult.agency.auditFeeUsd)} + ${latestEaaResult.agency.remediationHours}h manual dev + re-audit`;

    document.getElementById("kpiEaaFineCap").textContent = fmtEur(latestEaaResult.jurisdiction.maxStatutoryFineEur);
    document.getElementById("kpiEaaFineSub").textContent =
      `${fmtUsd(latestEaaResult.maxStatutoryFineUsd)} USD • ${latestEaaResult.jurisdiction.salesSuspensionRisk}`;

    document.getElementById("eaaScopeCallout").textContent = latestEaaResult.exemptionNote;

    const eaaLiveBody = document.getElementById("dynamicEaaComparisonBody");
    eaaLiveBody.innerHTML = `
      <tr>
        <td><strong>Manual Accessibility Agency Retainer</strong></td>
        <td class="num">${fmtUsd(latestEaaResult.agency.auditFeeUsd)}</td>
        <td class="num">${fmtUsd(latestEaaResult.agency.engCostUsd)} (${latestEaaResult.agency.remediationHours}h)</td>
        <td class="num">${fmtUsd(latestEaaResult.agency.revalidationUsd)}</td>
        <td class="num"><strong>${fmtUsd(latestEaaResult.agency.totalYear1Usd)}</strong></td>
        <td><span class="badge">Yes (Point-in-time)</span></td>
      </tr>
      <tr>
        <td><strong>Third-Party JS Overlay Widget</strong></td>
        <td class="num">${fmtUsd(latestEaaResult.overlay.subscriptionUsd)}</td>
        <td class="num">$0 (Unpatched DOM)</td>
        <td class="num">$0</td>
        <td class="num">${fmtUsd(latestEaaResult.overlay.subscriptionUsd)}</td>
        <td><span class="badge badge-danger">NON-COMPLIANT (100% DOM Risk)</span></td>
      </tr>
      <tr>
        <td><strong>Automated DOM AST / PR Fixer + CI Gate</strong></td>
        <td class="num">${fmtUsd(latestEaaResult.automatedPrFixer.platformUsd)}</td>
        <td class="num">${fmtUsd(latestEaaResult.automatedPrFixer.engReviewUsd)} (${latestEaaResult.automatedPrFixer.reviewHours}h)</td>
        <td class="num">$0 (Automated CI)</td>
        <td class="num"><strong>${fmtUsd(latestEaaResult.automatedPrFixer.totalYear1Usd)}</strong></td>
        <td><span class="badge badge-accent">COMPLIANT (Continuous EN 301 549)</span></td>
      </tr>
    `;

    // Tab 3 Board Audit Memo preview
    const memoMd = Engine.generateAuditMemoMarkdown(latestAiResult, latestEaaResult);
    document.getElementById("auditMemoPreview").value = memoMd;
  }

  function triggerDownload(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => activateTab(btn.dataset.tab));
    });

    const hash = (window.location.hash || "").replace("#", "");
    if (["tab-ai-act", "tab-eaa", "tab-audit-export"].includes(hash)) {
      activateTab(hash);
    }

    document.querySelectorAll("input, select").forEach((el) => {
      if (el.id !== "auditMemoPreview") {
        el.addEventListener("input", renderAll);
        el.addEventListener("change", renderAll);
      }
    });

    document.querySelectorAll(".download-md-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!latestAiResult) renderAll();
        const md = Engine.generateAuditMemoMarkdown(latestAiResult, latestEaaResult);
        triggerDownload(`eu-ai-act-eaa-board-audit-${latestAiResult.referenceDate}.md`, md, "text/markdown;charset=utf-8");
      });
    });

    document.querySelectorAll(".download-csv-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!latestAiResult) renderAll();
        const csv = Engine.generateAuditCsv(latestAiResult, latestEaaResult);
        triggerDownload(`eu-ai-act-eaa-compliance-schedule-${latestAiResult.referenceDate}.csv`, csv, "text/csv;charset=utf-8");
      });
    });

    const copyBtn = document.getElementById("copyMemoBtn");
    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        const md = document.getElementById("auditMemoPreview").value;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(md);
          copyBtn.textContent = "Copied Markdown Memo";
          setTimeout(() => {
            copyBtn.textContent = "Copy Markdown to Clipboard";
          }, 1800);
        }
      });
    }

    renderAll();
  });
})();
