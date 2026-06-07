// js/request.js

// 🌟 لقط الاسم وتحديث الـ Sidebar   
const loggedInUser = localStorage.getItem("username") || "Admin";
const sidebarName = document.getElementById("sidebarAdminName");
if (sidebarName) {
  sidebarName.textContent = loggedInUser; 
}

console.log(
  "Requests JS - Clean, Fully Fixed Brackets & Responsive Modal Version! 🩸📋",
);

const REQUESTS_API_URL = "https://ziad931.pythonanywhere.com/api/requests";

document.addEventListener("DOMContentLoaded", () => {
  // 1. جلب الداتا الحقيقية أول ما الصفحة تفتح
  fetchRequests();

  // 2. كود تشغيل المودال (Modal) المطور لزرار Create Blood Request
  const modal = document.getElementById("requestModal");
  const openBtn = document.getElementById("openModalBtn");
  // محاولة لقط زرار القفل بكافة الطرق الممكنة (ID أو كلاسات شائعة)
  const closeBtn =
    document.getElementById("closeModalBtn") ||
    document.querySelector(".close-modal") ||
    document.querySelector(".modal-close");
  const requestForm = document.getElementById("requestForm");

  if (openBtn && modal) {
    openBtn.onclick = (e) => {
      e.preventDefault();
      modal.classList.add("open");
    };
  }

  // قفل المودال عند الضغط على علامة الـ X
  if (closeBtn && modal) {
    closeBtn.onclick = () => {
      modal.classList.remove("open");
    };
  }

  // تكة صياعة: لو داس في أي حتة فاضية برة النافذة العائمة تقفل برضه
  window.onclick = (event) => {
    if (event.target == modal) {
      modal.classList.remove("open");
    }
  };

  // 3. كود عمل Submit لطلب جديد وإرساله للباكيند
  if (requestForm) {
    requestForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const allInputs = requestForm.querySelectorAll("input");
      const allSelects = requestForm.querySelectorAll("select");

      // لقط البيانات بالترتيب المضمون بناءً على تقسيم واجهتكم
      const hospitalName = allInputs[0]
        ? allInputs[0].value.trim()
        : "Assiut University Hospital";
      const patientName = allInputs[1] ? allInputs[1].value.trim() : "";
      const bloodType = allSelects[0] ? allSelects[0].value : "A+";

      const bagsInput =
        requestForm.querySelector('input[type="number"]') || allInputs[2];
      const bagsNeeded = bagsInput ? parseInt(bagsInput.value) : 1;

      if (!patientName || !bagsNeeded) {
        alert("Please fill in the Patient Name and Bags Needed! ⚠️");
        return;
      }

      const requestData = {
        hospital_name: hospitalName,
        patient_name: patientName,
        blood_type: bloodType,
        bags_needed: bagsNeeded,
        priority: "Immediate",
        status: "Pending",
      };

      console.log("Sending Data:", requestData);

      fetch(REQUESTS_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestData),
      })
        .then((res) => {
          // التقاط تفاصيل الخطأ لو السيرفر رفض (زي قفل الداتابيز أو عمود ناقص)
          if (!res.ok) {
            return res.json().then((errData) => {
              throw new Error(errData.error || "Server Internal Error");
            });
          }
          return res.json();
        })
        .then((data) => {
          alert("Blood Request Created Successfully! 🚀🎉");
          modal.classList.remove("open"); // إخفاء النافذة العائمة فوراً
          requestForm.reset(); // تصفير الخانات
          fetchRequests(); // ريفريش الجدول لايف بالطلب الجديد
        })
        .catch((err) => {
          alert(`❌ Failed to submit request!\nReason: ${err.message}`);
          console.error("Detailed Error:", err);
        });
    });
  }
}); // <--- قفلة الـ DOMContentLoaded المظبوطة بالملي بالثانية

// 4. دالة جلب وعرض الطلبات وتحديث الشاشة فوراً (كلوبال برة القوس عشان أزرار الجدول تشوفها)
function fetchRequests() {
  const tableBody = document.getElementById("requestsTableBody");

  // منع كاش المتصفح بـ Timestamp عشان يقرا الداتا الفريش غصب عنه بعد فك القفل
  fetch(`${REQUESTS_API_URL}?_=${new Date().getTime()}`)
    .then((res) => res.json())
    .then((requests) => {
      if (tableBody) {
        tableBody.innerHTML = "";

        if (!requests || requests.length === 0) {
          tableBody.innerHTML = `<tr><td colspan="8" style="text-align:center; color: #666;">No blood requests submitted yet.</td></tr>`;
          return;
        }

        requests.forEach((req) => {
          const newRow = document.createElement("tr");
          newRow.id = `req-row-${req.id}`; // زرع ID للسطر لتسهيل طيره لحظياً من الـ DOM

          if (req.priority && req.priority.toLowerCase() === "immediate") {
            newRow.className = "row-emergency";
          }

          let statusClass = "pending";
          if (req.status.toLowerCase() === "accepted") statusClass = "eligible";
          if (req.status.toLowerCase() === "rejected") statusClass = "expired";

          newRow.innerHTML = `
                        <td>#REQ-${req.id}</td>
                        <td class="hospital-name">${req.hospital_name || "Assiut University Hospital"}</td>
                        <td>${req.patient_name}</td>
                        <td><span class="blood-badge">${req.blood_type}</span></td>
                        <td class="bags-count">${req.bags_needed} Bags</td>
                        <td><span class="priority-badge ${req.priority ? req.priority.toLowerCase() : "emergency"}">${req.priority || "Immediate"}</span></td>
                        <td><span class="status-badge ${statusClass}">${req.status}</span></td>
                        <td>
                            <div class="decision-buttons">
                                <button class="btn-approve" onclick="handleApprove(${req.id})" ${req.status.toLowerCase() === "accepted" ? 'disabled style="opacity:0.5; cursor:not-allowed;"' : ""}>✅ Approve</button>
                                <button class="btn-reject" onclick="handleDelete(${req.id})">❌</button>
                            </div>
                        </td>
                    `;
          tableBody.appendChild(newRow);
        });
      }
    })
    .catch((err) => console.error("Error fetching requests:", err));
}

// 5. دالة الـ Approve مع إجبار الشاشة على التحديث
function handleApprove(reqId) {
  fetch(`${REQUESTS_API_URL}/${reqId}/approve`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
  })
    .then((res) => res.json())
    .then((data) => {
      alert("Request Approved! 🎉");
      fetchRequests();
    })
    .catch((err) => console.error("Error approving request:", err));
}

// 6. دالة الحذف النهائي من الداتابيز ومن واجهة الموقع فوراً (DOM Removal)
function handleDelete(reqId) {
  if (
    confirm(
      "Are you sure you want to delete this request permanently from Database? ⚠️",
    )
  ) {
    fetch(`${REQUESTS_API_URL}/${reqId}`, {
      method: "DELETE",
    })
      .then((res) => res.json())
      .then((data) => {
        alert("Request Deleted! 🗑️");
        // حذف السطر من الشاشة فوراً بإيدنا لتفادي أي تهنيج كاش
        const row = document.getElementById(`req-row-${reqId}`);
        if (row) {
          row.remove();
        } else {
          fetchRequests();
        }
      })
      .catch((err) => console.error("Error deleting request:", err));
  }
}
