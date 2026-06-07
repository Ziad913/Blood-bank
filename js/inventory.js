// js/inventory.js

// 🌟 لقط الاسم وتحديث الـ Sidebar  
const loggedInUser = localStorage.getItem("username") || "Admin";
const sidebarName = document.getElementById("sidebarAdminName");
if (sidebarName) {
  sidebarName.textContent = loggedInUser; 
}

console.log(
  "Blood Inventory JS - Live Counters, Dynamic Progress Bars & Alerts! 🩸📦",
);

const BAGS_API_URL = "https://ziad931.pythonanywhere.com/api/blood_bags";

// 💡 حدد هنا السعة القصوى للمخزن (مثلاً الكارت يملى 100% لو وصلنا 50 كيس)
const MAX_CAPACITY = 50;

document.addEventListener("DOMContentLoaded", () => {
  const tableBody =
    document.querySelector(".custom-table tbody") ||
    document.querySelector("table tbody");

  // 1. جلب الأكياس وتحديث العدادات أول ما الصفحة تفتح
  fetchBloodBags();

  function fetchBloodBags() {
    fetch(BAGS_API_URL)
      .then((res) => res.json())
      .then((bags) => {
        // تحديث العدادات والـ Progress Bars والإنذارات بناءً على الداتا الحقيقية
        updateCounters(bags);

        // رسم الجدول من تحت
        if (tableBody) {
          tableBody.innerHTML = ""; // مسح أي داتا قديمة ثابتة

          if (!bags || bags.length === 0) {
            tableBody.innerHTML = `<tr><td colspan="8" style="text-align:center; color: #666;">No blood bags available in inventory.</td></tr>`;
            return;
          }

          bags.forEach((bag) => {
            const newRow = document.createElement("tr");

            let statusClass = "available";
            if (bag.status.toLowerCase() === "issued") statusClass = "issued";
            if (bag.status.toLowerCase() === "expired") statusClass = "expired";

            newRow.innerHTML = `
                            <td>#BAG-${bag.id}</td>
                            <td><span class="blood-badge">${bag.blood_type}</span></td>
                            <td>${bag.donor_name || "System Generated"}</td>
                            <td>${bag.donation_date}</td>
                            <td style="color: #ff5566; font-weight: 500;">${bag.expiry_date}</td>
                            <td>${bag.storage_location}</td>
                            <td><span class="status-badge ${statusClass}">${bag.status.toUpperCase()}</span></td>
                            <td>
                                <button class="btn-action edit btn-update-bag" data-id="${bag.id}" data-status="${bag.status}">🔄 Update</button>
                            </td>
                        `;
            tableBody.appendChild(newRow);
          });

          setupUpdateButtons();
        }
      })
      .catch((err) => console.error("Error fetching blood bags:", err));
  }

  // --- 📊 2. دالة حساب وتحديث العدادات، الأشرطة، والإنذارات أوتوماتيكياً ---
  function updateCounters(bags) {
    const counts = {
      "A+": 0,
      "A-": 0,
      "B+": 0,
      "B-": 0,
      "AB+": 0,
      "AB-": 0,
      "O+": 0,
      "O-": 0,
    };

    // عد الأكياس الحقيقية المتاحة فقط
    bags.forEach((bag) => {
      if (
        bag.status.toLowerCase() === "available" &&
        counts.hasOwnProperty(bag.blood_type)
      ) {
        counts[bag.blood_type]++;
      }
    });

    // خريطة لربط الفصيلة بالـ ID اللي في الـ HTML
    const idMapping = {
      "A+": "count-Ap",
      "A-": "count-An",
      "B+": "count-Bp",
      "B-": "count-Bn",
      "AB+": "count-ABp",
      "AB-": "count-ABn",
      "O+": "count-Op",
      "O-": "count-On",
    };

    // تحديث الداتا والـ Progress Bars لكل كارت
    for (const [bloodType, id] of Object.entries(idMapping)) {
      const countElement = document.getElementById(id);
      if (countElement) {
        const currentCount = counts[bloodType];
        countElement.innerText = currentCount;

        // نوصل للكارت الكبير الشايل الفصيلة دي
        const card = countElement.closest(".stock-card");
        if (card) {
          const statusIndicator = card.querySelector(".status-indicator");
          const progressBar = card.querySelector(".progress-bar");

          // 📐 الحسبة السحرية للـ Progress Bar
          // النسبة المئوية = (العدد الحالي / الحد الأقصى) * 100
          let percentage = (currentCount / MAX_CAPACITY) * 100;
          if (percentage > 100) percentage = 100; // عشان الشريط ميعبرش الكارت لو العدد كبير

          // تحديث عرض الشريط لايف بناءً على النسبة
          if (progressBar) {
            progressBar.style.width = `${percentage}%`;
          }

          // التحكم في حالة الكارت والإنذارات والـ Classes
          if (currentCount < 3) {
            card.className = "card stock-card status-critical";
            if (statusIndicator) {
              statusIndicator.innerText = "Critical Shortage";
              statusIndicator.classList.add("animate-pulse");
            }
          } else if (currentCount >= 3 && currentCount < 10) {
            // حتة زيادة صايعة: لو المخزون قليل شوية بس مش خطر (بين 3 و 10)
            card.className = "card stock-card status-warning";
            if (statusIndicator) {
              statusIndicator.innerText = "Low Stock";
              statusIndicator.classList.remove("animate-pulse");
            }
          } else {
            // لو المخزون تمام ومستقر (10 أو أكتر)
            card.className = "card stock-card status-stable";
            if (statusIndicator) {
              statusIndicator.innerText = "Stable";
              statusIndicator.classList.remove("animate-pulse");
            }
          }
        }
      }
    }
  }

  // --- 🔄 3. دالة تشغيل زرار الـ Update لكل كيس دم ---
  function setupUpdateButtons() {
    document.querySelectorAll(".btn-update-bag").forEach((btn) => {
      btn.onclick = function () {
        const bagId = this.getAttribute("data-id");
        const currentStatus = this.getAttribute("data-status");

        const newStatus = prompt(
          `Update Status for Bag #BAG-${bagId}\n\nCurrent Status: ${currentStatus.toUpperCase()}\n\nType one of the following:\n1. available\n2. issued\n3. expired`,
          currentStatus,
        );

        if (newStatus === null) return;

        const cleanStatus = newStatus.trim().toLowerCase();

        if (
          cleanStatus === "available" ||
          cleanStatus === "issued" ||
          cleanStatus === "expired"
        ) {
          fetch(`${BAGS_API_URL}/${bagId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status: cleanStatus }),
          })
            .then((res) => res.json())
            .then((data) => {
              alert("Blood Bag Status Updated! 🚀");
              fetchBloodBags(); // ريفريش لحظي للجدول والعدادات والـ Progress Bars!
            })
            .catch((err) => console.error("Error updating bag:", err));
        } else {
          alert(
            "⚠️ Invalid status! Please type either: available, issued, or expired.",
          );
        }
      };
    });
  }
});
