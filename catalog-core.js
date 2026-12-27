export function renderCatalogHTML(data) {
  const itemsRows = (data.items || [])
    .map(
      (item, i) => `
      <tr>
        <td>${i + 1}</td>
        <td>${escapeHTML(item.name || "")}</td>
        <td>${escapeHTML(item.price || "")}</td>
      </tr>`
    )
    .join("");

  const imageHTML = data.imageUrl
    ? `<img src="${escapeAttr(data.imageUrl)}" crossorigin="anonymous" style="max-width:100%;max-height:220px;object-fit:cover;border-radius:8px;" />`
    : "";

  const videoHTML = data.videoUrl
    ? `<p style="margin-top:10px;"><strong>Video Link:</strong> <a href="${escapeAttr(data.videoUrl)}" target="_blank">${escapeHTML(data.videoUrl)}</a></p>`
    : "";

  return `
    <div id="pdf-sheet" style="font-family:Arial,sans-serif;padding:24px;color:#111;background:#fff;max-width:760px;margin:auto;">
      <h2 style="margin:0 0 6px;">${escapeHTML(data.companyName || "Catalog")}</h2>
      <p style="margin:0 0 14px;color:#555;">${escapeHTML(data.phone || "")} | ${escapeHTML(data.address || "")}</p>
      ${imageHTML}
      <table border="1" cellspacing="0" cellpadding="8" style="width:100%;border-collapse:collapse;margin-top:14px;">
        <thead>
          <tr><th>#</th><th>Item</th><th>Price</th></tr>
        </thead>
        <tbody>${itemsRows}</tbody>
      </table>
      ${videoHTML}
    </div>
  `;
}

export async function downloadCatalogPDF(data, filename = "catalog.pdf") {
  const mount = document.getElementById("preview-mount");
  mount.innerHTML = renderCatalogHTML(data);

  const imgs = mount.querySelectorAll("img");
  await Promise.all(
    Array.from(imgs).map((img) =>
      img.complete
        ? Promise.resolve()
        : new Promise((res) => {
            img.onload = res;
            img.onerror = res;
          })
    )
  );

  const opt = {
    margin: 8,
    filename,
    image: { type: "jpeg", quality: 0.92 },
    html2canvas: { scale: 2, useCORS: true },
    jsPDF: { unit: "mm", format: "a4", orientation: "portrait" }
  };

  await window.html2pdf().set(opt).from(document.getElementById("pdf-sheet")).save();
}

function escapeHTML(str) {
  return String(str).replace(/[&<>"']/g, (m) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[m]));
}

function escapeAttr(str) {
  return escapeHTML(str);
}

