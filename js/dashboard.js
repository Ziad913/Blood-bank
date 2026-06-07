// js/dashboard.js

// 🌟 لقط الاسم وتحديث الـ Sidebar فوراً
const loggedInUser = localStorage.getItem("username") || "Admin";
const sidebarName = document.getElementById("sidebarAdminName");
if (sidebarName) {
  sidebarName.textContent = loggedInUser;
}

console.log(
  "Dashboard JS - Reading Live Statistics & Drawing Blood Chart! 📊🩸",
);

// 🌐 تعريف روابط الـ APIs (تأكد من مطابقتها للباكيند)
const BASE_URL = "https://ziad931.pythonanywhere.com/api";
const STATS_API_URL = `${BASE_URL}/stats`; // 🔥 غيرناه لمسار واضح بدل الـ / الرئيسي
const DIST_API_URL = `${BASE_URL}/blood_distribution`;
const RECENT_REQ_URL = `${BASE_URL}/dashboard/recent-requests`;
const ALERTS_API_URL = `${BASE_URL}/alerts`;

// 🎯 تجميع كل الأحداث عند تحميل الصفحة في مكان واحد منعاً للتعارض
document.addEventListener("DOMContentLoaded", () => {
  updateCurrentDate();
  fetchDashboardStats();
  renderBloodDistribution();
  loadRecentEmergencyRequests();
  updateAlertsCount();
});

// --- دالة تحديث التاريخ الحالي تلقائياً ---
function updateCurrentDate() {
  const dateElement = document.getElementById("currentDate");
  if (dateElement) {
    const options = {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    };
    const today = new Date();
    dateElement.innerHTML = `📅 ${today.toLocaleDateString("en-US", options)}`;
  }
}

// --- دالة تحديث الكروت الرقمية العلوية ---
function fetchDashboardStats() {
  fetch(STATS_API_URL)
    .then((res) => {
      if (!res.ok) throw new Error("Network response was not ok");
      return res.json();
    })
    .then((stats) => {
      const cards = document.querySelectorAll(".stat-card");
      if (cards.length >= 3) {
        // الكارت الأول: إجمالي المتبرعين
        const donorNum =
          cards[0].querySelector(".stat-number") ||
          cards[0].querySelector("h3");
        if (donorNum) donorNum.innerText = stats.total_donors ?? 0;

        // الكارت الثاني: المخزون الحالي
        const bagsNum =
          cards[1].querySelector(".stat-number") ||
          cards[1].querySelector("h3");
        if (bagsNum) bagsNum.innerText = (stats.available_bags ?? 0) + " Bags";

        // الكارت الثالث: الطلبات المعلقة
        const reqNum =
          cards[2].querySelector(".stat-number") ||
          cards[2].querySelector("h3");
        if (reqNum) reqNum.innerText = stats.pending_requests ?? 0;
      }
    })
    .catch((err) => console.error("Error loading dashboard stats:", err));
}

// --- دالة جلب البيانات ورسم الـ Doughnut Chart ---
function renderBloodDistribution() {
  const ctx = document.getElementById("bloodDistributionChart");
  if (!ctx) {
    console.warn(
      "Warning: canvas element with ID 'bloodDistributionChart' not found.",
    );
    return;
  }

  fetch(DIST_API_URL)
    .then((res) => res.json())
    .then((data) => {
      const labels = Object.keys(data);
      const values = Object.values(data);

      new Chart(ctx, {
        type: "doughnut",
        data: {
          labels: labels,
          datasets: [
            {
              label: "Bags Available",
              data: values,
              backgroundColor: [
                "#ff5566",
                "#ff7788",
                "#36a2eb",
                "#4bc0c0",
                "#ffcd56",
                "#ff9f40",
                "#4caf50",
                "#8bc34a",
              ],
              borderWidth: 2,
              borderColor: "#ffffff",
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: "65%",
          plugins: {
            legend: {
              position: "bottom",
              labels: { color: "#333", font: { size: 14, weight: "500" } },
            },
          },
        },
      });
    })
    .catch((err) =>
      console.error("Error loading blood distribution chart:", err),
    );
}

// --- جلب الطلبات الطارئة الأخيرة وعرضها في الجدول ---
function loadRecentEmergencyRequests() {
  const tableBody = document.getElementById("recentRequestsTable");
  if (!tableBody) return;

  fetch(RECENT_REQ_URL)
    .then((res) => res.json())
    .then((requests) => {
      tableBody.innerHTML = "";

      if (!requests || requests.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-gray);">No recent requests found.</td></tr>`;
        return;
      }

      requests.forEach((req) => {
        const tr = document.createElement("tr");
        const priorityClass =
          req.priority?.toLowerCase() === "emergency"
            ? "badge-danger"
            : "badge-warning";
        const statusClass =
          req.status?.toLowerCase() === "pending"
            ? "status-pending"
            : "status-approved";

        tr.innerHTML = `
            <td>#REQ-${req.id}</td>
            <td><strong>${req.hospital}</strong></td>
            <td><span class="blood-type-badge">${req.blood_type}</span></td>
            <td>${req.quantity} Bags</td>
            <td><span class="priority-badge ${priorityClass}">${req.priority}</span></td>
            <td><span class="status-dot ${statusClass}"></span> ${req.status}</td>
        `;
        tableBody.appendChild(tr);
      });
    })
    .catch((err) => {
      console.error("Error loading recent requests:", err);
      tableBody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: red;">Error loading data.</td></tr>`;
    });
}

// --- دالة لجلب عدد الإنذارات الفعلية وتحديث الـ Badge ---
function updateAlertsCount() {
  const badgeElement = document.getElementById("alertsCount");
  if (!badgeElement) return;

  fetch(ALERTS_API_URL)
    .then((res) => res.json())
    .then((alerts) => {
      const count = alerts.length || 0;
      badgeElement.textContent = count;
      badgeElement.style.display = count === 0 ? "none" : "inline-block";
    })
    .catch((err) => {
      console.error("Error fetching alerts count:", err);
      badgeElement.textContent = "!";
    });
}
