import { get, post, patch, del } from "../api.js";

let currentPage = 1;
const pageSize = 20;
let allInvoices = [];

function escape(str) {
  const d = document.createElement("div");
  d.textContent = str ?? "";
  return d.innerHTML;
}

export function init() {
  document.getElementById("btn-add").addEventListener("click", () => {
    const property_id = prompt("Property ID:");
    if (!property_id) return;

    const amount = prompt("Amount:");
    if (!amount) return;

    post("/invoices", { property_id, amount: Number(amount) }).then(() => {
      currentPage = 1;
      loadInvoices();
    }).catch((e) => alert(e.message));
  });

  loadInvoices();
}

async function loadInvoices() {
  try {
    const response = await get(`/invoices?page=${currentPage}&limit=${pageSize}`);
    const { data, pagination } = response;
    allInvoices = data;

    document.getElementById("table-body").innerHTML = data
      .map(
        (inv) => `
        <tr class="hover:bg-slate-700/50 transition-colors">
          <td class="px-6 py-4 text-sm text-slate-300">${escape(inv.property_id?.slice(0, 8))}</td>
          <td class="px-6 py-4 text-sm text-slate-400">${escape(inv.amount) || 0}</td>
          <td class="px-6 py-4 text-sm">
            <span class="px-2 py-1 rounded text-xs font-semibold ${
              inv.status === "paid"
                ? "bg-green-500/20 text-green-400"
                : inv.status === "overdue"
                  ? "bg-red-500/20 text-red-400"
                  : "bg-yellow-500/20 text-yellow-400"
            }">
              ${escape(inv.status) || "pending"}
            </span>
          </td>
          <td class="px-6 py-4 text-sm text-slate-400">${escape(inv.due_date) || "—"}</td>
          <td class="px-6 py-4 text-sm">
            <button class="text-blue-400 hover:text-blue-300 mr-3 btn-edit" data-id="${inv.id}">Edit</button>
            <button class="text-red-400 hover:text-red-300 btn-del" data-id="${inv.id}">Delete</button>
          </td>
        </tr>
      `,
      )
      .join("");

    document.getElementById("table-body").querySelectorAll(".btn-edit").forEach((b) => {
      b.onclick = () => editInvoice(b.dataset.id);
    });
    document.getElementById("table-body").querySelectorAll(".btn-del").forEach((b) => {
      b.onclick = () => deleteInvoice(b.dataset.id);
    });

    document.getElementById("pagination").innerHTML = `
      <div class="flex items-center justify-between mt-6">
        <div class="text-sm text-slate-400">
          Page ${pagination.page} of ${pagination.pages} (${pagination.total} total)
        </div>
        <div class="flex gap-2">
          <button ${currentPage === 1 ? "disabled" : ""} class="px-4 py-2 rounded bg-slate-700 hover:bg-slate-600 disabled:opacity-50 btn-prev">Prev</button>
          <button ${currentPage >= pagination.pages ? "disabled" : ""} class="px-4 py-2 rounded bg-slate-700 hover:bg-slate-600 disabled:opacity-50 btn-next">Next</button>
        </div>
      </div>
    `;
    document.querySelector(".btn-prev")?.addEventListener("click", previousPage);
    document.querySelector(".btn-next")?.addEventListener("click", nextPage);
  } catch (e) {
    document.getElementById("table-body").innerHTML = `<tr><td colspan="5" class="text-center py-4 text-red-400">${escape(e.message)}</td></tr>`;
  }
}

function nextPage() {
  currentPage++;
  loadInvoices();
}

function previousPage() {
  if (currentPage > 1) currentPage--;
  loadInvoices();
}

function editInvoice(id) {
  const invoice = allInvoices.find((inv) => inv.id === id);
  if (!invoice) return;

  const status = prompt("Status (pending/paid/overdue/cancelled):", invoice.status);
  if (!status) return;

  patch(`/invoices/${id}`, { status }).then(() => {
    loadInvoices();
  }).catch((e) => alert(e.message));
}

function deleteInvoice(id) {
  if (!confirm("Delete this invoice?")) return;

  del(`/invoices/${id}`).then(() => {
    loadInvoices();
  }).catch((e) => alert(e.message));
}
