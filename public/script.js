// Hàm lưu trạng thái ghim vào localStorage
function setPinned(key, value) {
  const pinned = JSON.parse(localStorage.getItem("pinned") || "{}");
  pinned[key] = value;
  localStorage.setItem("pinned", JSON.stringify(pinned));
}

function getPinned(key) {
  const pinned = JSON.parse(localStorage.getItem("pinned") || "{}");
  return pinned[key] || false;
}

// Load dữ liệu từ server
async function loadData() {
  const res = await fetch('/data');
  const data = await res.json();
  renderTable(data);
}

async function searchData() {
  const keyword = document.getElementById("searchBox").value.trim();
  const res = await fetch('/search?q=' + encodeURIComponent(keyword));
  const data = await res.json();
  renderTable(data);
}

let sortOrder = "desc"; // mặc định: gần → xa

document.getElementById("sortBtn").addEventListener("click", () => {
  sortOrder = sortOrder === "asc" ? "desc" : "asc";
  document.getElementById("sortBtn").innerText =
    sortOrder === "asc" ? "Sắp xếp: Xa → Gần ↑" : "Sắp xếp: Gần → Xa ↓";
  loadData();
});

function parseDate(str) {
  return new Date(str.replace(" ", "T") + ":00");
}

function renderTable(data) {
  const tbody = document.querySelector("#dataTable tbody");
  tbody.innerHTML = "";

  const now = new Date();

  // Gom tất cả entries lại thành một mảng chung
  let allEntries = [];
  data.forEach(diskObj => {
    diskObj.entries.forEach(entry => {
      const key = `${diskObj.disk}|${entry.name}|${entry.datetime}`;
      const pinned = getPinned(key); // lấy trạng thái ghim từ localStorage
      allEntries.push({
        disk: diskObj.disk,
        name: entry.name,
        datetime: entry.datetime,
        pinned
      });
    });
  });

  // Sắp xếp toàn bộ entries theo sortOrder
  allEntries.sort((a, b) => {
    const da = parseDate(a.datetime);
    const db = parseDate(b.datetime);
    return sortOrder === "asc" ? da - db : db - da;
  });

  // Đưa các entry ghim xuống cuối bảng
  const pinnedEntries = allEntries.filter(e => e.pinned);
  const normalEntries = allEntries.filter(e => !e.pinned);
  const finalEntries = [...normalEntries, ...pinnedEntries];

  // Render bảng
  finalEntries.forEach(entry => {
    const row = tbody.insertRow();
    row.insertCell(0).innerText = entry.disk;
    row.insertCell(1).innerText = entry.name;
    row.insertCell(2).innerText = entry.datetime;

    // Cột hành động: Xóa + Ghim
    const actionCell = row.insertCell(3);

    // Nút Xóa
    const delBtn = document.createElement("button");
    delBtn.innerText = "Xóa";
    delBtn.classList.add("delete-btn");
    delBtn.disabled = entry.pinned; // nếu ghim thì không cho xóa
    if (!entry.pinned) {
      delBtn.onclick = () => confirmDelete(entry.disk, entry.name, entry.datetime);
    }
    actionCell.appendChild(delBtn);

    // Nút Ghim
    const pinBtn = document.createElement("button");
    pinBtn.innerText = entry.pinned ? "📌 Đã ghim" : "📌 Ghim";
    pinBtn.classList.add("pin-btn");
    pinBtn.onclick = () => {
      const key = `${entry.disk}|${entry.name}|${entry.datetime}`;
      setPinned(key, !entry.pinned); // toggle trạng thái ghim trong localStorage
      loadData();
    };
    actionCell.appendChild(pinBtn);

    // Nếu ghim thì đổi màu viền
    if (entry.pinned) {
      row.classList.add("pinned-row");
    }

    // Tô màu theo mốc thời gian
    const entryDate = parseDate(entry.datetime);
    const diffDays = (now - entryDate) / (1000 * 60 * 60 * 24);

    if (diffDays > 365) row.classList.add("expired-1y");
    else if (diffDays > 180) row.classList.add("expired-6m");
    else if (diffDays > 90) row.classList.add("expired-3m");
  });
}

// Hỏi xác nhận khi xóa
async function confirmDelete(disk, name, datetime) {
  if (confirm("Bạn có chắc chắn muốn xóa dữ liệu này không?")) {
    await deleteEntry(disk, name, datetime);
  }
}

// Hỏi xác nhận khi xóa
async function confirmDelete(disk, name, datetime) {
  if (confirm("Bạn có chắc chắn muốn xóa dữ liệu này không?")) {
    await deleteEntry(disk, name, datetime);
  }
}

// Thêm dữ liệu
document.getElementById("dataForm").addEventListener("submit", async function (e) {
  e.preventDefault();
  const disk = document.getElementById("diskName").value.trim();
  const name = document.getElementById("storageName").value.trim();
  const datetime = document.getElementById("dateTime").value.replace("T", " ");

  await fetch('/data', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ disk, name, datetime })
  });

  loadData();
  this.reset();
});

// Xóa dữ liệu
async function deleteEntry(disk, name, datetime) {
  await fetch('/data', {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ disk, name, datetime })
  });
  loadData();
}

// Xóa sạch
async function clearAll() {
  await fetch('/clear', { method: 'DELETE' });
  loadData();
}

// Load dữ liệu khi mở trang
loadData();