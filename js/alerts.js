// js/alerts.js

// 🌟 لقط الاسم وتحديث الـ Sidebar
const loggedInUser = localStorage.getItem("username") || "Admin";
const sidebarName = document.getElementById("sidebarAdminName");
if (sidebarName) {
  sidebarName.textContent = loggedInUser;
}

console.log("Alerts JS - Monitoring Stock & Hospital Demands! 🚨");

const ALERTS_API_URL = "https://ziad931.pythonanywhere.com/api/alerts";

document.addEventListener("DOMContentLoaded", () => {
  fetchSystemAlerts();

  // تكة صياعة: تحديث التنبيهات تلقائياً كل 30 ثانية من غير ما الإدمن يعمل ريفريش
  setInterval(fetchSystemAlerts, 30000);
});

function fetchSystemAlerts() {
  const container = document.getElementById("alertsContainer");
  if (!container) return;

  fetch(`${ALERTS_API_URL}?_=${new Date().getTime()}`)
    .then((res) => res.json())
    .then((alerts) => {
      container.innerHTML = ""; // تصفير الحاوية

      if (!alerts || alerts.length === 0) {
        container.innerHTML = `
                    <div class="no-alerts">
                        <div class="success-icon">✅</div>
                        <h3>System is Stable</h3>
                        <p>All blood types are well-stocked, and there are no pending requests!</p>
                    </div>`;
        return;
      }

      // رص التنبيهات لايف
      alerts.forEach((alert) => {
        const card = document.createElement("div");
        // تحديد كلاس اللون بناءً على نوع التنبيه (danger للناقص، urgent للطلبات العاجلة)
        card.className = `alert-card ${alert.type}`;

        card.innerHTML = `
                    <div class="alert-icon-side">
                        ${alert.type === "danger" ? "🩸" : "⚠️"}
                    </div>
                    <div class="alert-content">
                        <div class="alert-header">
                            <h4>${alert.title}</h4>
                            <span class="alert-time-badge">${alert.time}</span>
                        </div>
                        <p>${alert.message}</p>
                    </div>
                `;
        container.appendChild(card);
      });
    })
    .catch((err) => console.error("Error loading system alerts:", err));
}
