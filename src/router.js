import { renderSidebar } from "./components/sidebar.js";

const routes = {
  "": { module: () => import("./pages/dashboard.js"), template: dashboardTemplate },
  "index": { module: () => import("./pages/dashboard.js"), template: dashboardTemplate },
  "properties": { module: () => import("./pages/properties.js"), template: propertiesTemplate },
  "contacts": { module: () => import("./pages/contacts.js"), template: contactsTemplate },
  "suppliers": { module: () => import("./pages/suppliers.js"), template: suppliersTemplate },
  "invoices": { module: () => import("./pages/invoices.js"), template: invoicesTemplate },
  "maintenance": { module: () => import("./pages/maintenance.js"), template: maintenanceTemplate },
  "documents": { module: () => import("./pages/documents.js"), template: documentsTemplate },
  "data-sources": { module: () => import("./pages/data-sources.js"), template: dataSourcesTemplate },
};

function pageHeader(title, subtitle, addLabel) {
  return `
    <div class="page-header">
      <div>
        <h1 class="page-title">${title}</h1>
        ${subtitle ? `<p class="page-subtitle">${subtitle}</p>` : ""}
      </div>
      ${addLabel ? `<button class="btn btn-primary" id="btn-add"><i class="fa-solid fa-plus mr-1.5"></i>${addLabel}</button>` : ""}
    </div>`;
}

function tableCard(title, bodyId, cols) {
  return `
    <div class="card">
      <div class="card-header"><h2 class="card-title">${title}</h2></div>
      <div class="table-responsive">
        <table class="data-table">
          <thead><tr>${cols.map((c) => `<th>${c}</th>`).join("")}</tr></thead>
          <tbody id="${bodyId}"></tbody>
        </table>
      </div>
      <div id="pagination" class="pagination-bar"></div>
    </div>`;
}

function dashboardTemplate() {
  return `
    ${pageHeader("Portfolio Overview", "Key metrics across your entire property portfolio")}
    <div id="kpi-grid" class="kpi-grid"></div>
    <div class="dashboard-cols">
      <div class="card">
        <div class="card-header"><h2 class="card-title">Recent Activity</h2></div>
        <div id="recent-activity" class="recent-activity"></div>
      </div>
    </div>`;
}

function propertiesTemplate() {
  return `
    ${pageHeader("Properties", "All managed properties", "Add Property")}
    ${tableCard("Properties", "props-body", ["Property", "Address", "Type", "Status", ""])}`;
}

function contactsTemplate() {
  return `
    ${pageHeader("Contacts", "Owners, tenants, agents and managers", "Add Contact")}
    ${tableCard("Contacts", "table-body", ["Name", "Email", "Phone", "Company", ""])}`;
}

function suppliersTemplate() {
  return `
    ${pageHeader("Suppliers", "Active and inactive vendors", "Add Supplier")}
    ${tableCard("Suppliers", "sup-body", ["Supplier", "Service", "Phone", "Email", "Status", ""])}`;
}

function invoicesTemplate() {
  return `
    ${pageHeader("Invoices", "Issued invoices across the portfolio", "Add Invoice")}
    ${tableCard("Invoices", "table-body", ["Property", "Amount", "Status", "Due", ""])}`;
}

function maintenanceTemplate() {
  return `
    ${pageHeader("Maintenance", "Tasks and work orders", "Add Task")}
    ${tableCard("Maintenance", "maint-body", ["Property", "Title", "Status", "Priority", "Cost", ""])}`;
}

function documentsTemplate() {
  return `
    ${pageHeader("Documents", "Uploaded files and statements")}
    <div class="grid-2">
      ${tableCard("Documents", "doc-body", ["File", "Type", "Status", "Pages", ""])}
      ${tableCard("Statements", "stmt-body", ["Type", "Account", "Period", "Total Due", "Status"])}
    </div>
    <div class="card mt-4">
      <div class="card-header"><h2 class="card-title">Upload Document</h2></div>
      <form id="upload-form" class="upload-form">
        <input type="file" id="file-input" class="input-field" required />
        <select id="doc-type" class="input-field">
          <option value="contract">Contract</option>
          <option value="statement">Statement</option>
          <option value="invoice">Invoice</option>
          <option value="other">Other</option>
        </select>
        <input type="text" id="prop-id" class="input-field" placeholder="Property ID (optional)" />
        <button class="btn btn-primary" type="submit">Upload</button>
      </form>
    </div>`;
}

function dataSourcesTemplate() {
  return `
    ${pageHeader("Data Sources", "Integrations and sync history", "Add Source")}
    ${tableCard("Sources", "src-body", ["Name", "Type", "Status", "Last Sync", ""])}
    ${tableCard("Sync Runs", "run-body", ["Source", "Status", "Processed", "Created", "Updated", "Failed", "Finished"])}`;
}

function currentRoute() {
  const hash = window.location.hash.replace(/^#\/?/, "");
  return hash.split("?")[0] || "";
}

async function render() {
  const route = currentRoute();
  const entry = routes[route] || routes[""];
  const content = document.getElementById("content");
  if (!content) return;

  content.innerHTML = entry.template();
  document.getElementById("sidebar").innerHTML = renderSidebar(route || "index");

  try {
    const mod = await entry.module();
    if (typeof mod.init === "function") mod.init();
  } catch (err) {
    console.error("Failed to load page module:", err);
    content.innerHTML = `<div class="empty-state"><p class="text-sm text-red-400">Failed to load page.</p></div>`;
  }
}

export function startRouter() {
  window.addEventListener("hashchange", render);
  render();
}
