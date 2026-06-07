// js/donors.js

// 🌟 لقط الاسم وتحديث الـ Sidebar
const loggedInUser = localStorage.getItem("username") || "Admin";
const sidebarName = document.getElementById("sidebarAdminName");
if (sidebarName) {
  sidebarName.textContent = loggedInUser; 
}

console.log("Donors JS - Fully Loaded & Safe Guarded! 🩸");

const API_URL = "https://ziad931.pythonanywhere.com/api/donors";
let editDonorId = null;

document.addEventListener("DOMContentLoaded", () => {
  const modal = document.getElementById("donorModal");
  const openBtn = document.getElementById("openModalBtn");
  const closeModalBtn = document.getElementById("closeModalBtn");
  const donorForm = document.getElementById("donorForm");
  const tableBody =
    document.querySelector(".custom-table tbody") ||
    document.querySelector("table tbody");
  const modalTitle = modal ? modal.querySelector("h2") : null;

  // عناصر الفلترة والسيرش 🔍 (لو مش موجودة مش هتعطل الكود)
  const searchInput = document.getElementById("searchDonor");
  const filterBloodType = document.getElementById("filterBloodType");
  const filterStatus = document.getElementById("filterStatus");

  // عناصر الـ Steps جوه المودال
  const nextBtn = document.getElementById("nextBtn");
  const prevBtn = document.getElementById("prevBtn");
  const step1Content = document.getElementById("step1-content");
  const step2Content = document.getElementById("step2-content");
  const step1Indicator = document.getElementById("step1-indicator");
  const step2Indicator = document.getElementById("step2-indicator");

  // 1. جلب المتبرعين أول ما الصفحة تفتح
  fetchDonors();

  function fetchDonors() {
    fetch(API_URL)
      .then((response) => response.json())
      .then((donors) => {
        if (tableBody) {
          tableBody.innerHTML = "";

          if (!donors || donors.length === 0) {
            tableBody.innerHTML = `<tr><td colspan="9" style="text-align:center; color: #666;">No donors registered yet.</td></tr>`;
            return;
          }

          donors.forEach((donor) => {
            const newRow = document.createElement("tr");
            const lastDon = donor.last_donation_date
              ? donor.last_donation_date
              : "Never (First Time)";

            newRow.innerHTML = `
                            <td>#DON-${donor.id}</td>
                            <td><span class="donor-name">${donor.full_name}</span></td>
                            <td><span class="blood-badge">${donor.blood_type}</span></td>
                            <td>${donor.age} / ${donor.gender.charAt(0).toUpperCase() + donor.gender.slice(1)}</td>
                            <td>${donor.phone}</td>
                            <td style="color: #64ffda; font-weight: 500;">${lastDon}</td>
                            <td>${donor.registration_date}</td>
                            <td><span class="status-badge eligible">Eligible</span></td>
                            <td>
                                <div class="actions-buttons">
                                    <button class="btn-action edit" title="Edit" data-id="${donor.id}">✏️</button>
                                    <button class="btn-action delete" title="Delete" data-id="${donor.id}">🗑️</button>
                                </div>
                            </td>
                        `;
            tableBody.appendChild(newRow);
          });

          // تشغيل أزرار التعديل والحذف
          setupTableButtons();
        }
      })
      .catch((err) => console.error("Error fetching donors:", err));
  }

  // 2. دالة ربط كليك الحذف والتعديل
  function setupTableButtons() {
    document.querySelectorAll(".btn-action.delete").forEach((btn) => {
      btn.onclick = function () {
        const id = this.getAttribute("data-id");
        if (
          confirm(
            "Are you sure you want to delete this donor and their blood bags? ⚠️",
          )
        ) {
          fetch(`${API_URL}/${id}`, { method: "DELETE" })
            .then((res) => res.json())
            .then((data) => {
              alert("Donor Deleted! 🗑️");
              fetchDonors();
            })
            .catch((err) => console.error(err));
        }
      };
    });

    document.querySelectorAll(".btn-action.edit").forEach((btn) => {
      btn.onclick = function () {
        const id = this.getAttribute("data-id");
        editDonorId = id;

        const row = this.closest("tr");
        const name = row.querySelector(".donor-name").innerText;
        const phone = row.cells[4].innerText;
        const ageGender = row.cells[3].innerText.split(" / ");
        const bType = row.querySelector(".blood-badge").innerText;
        let lastDonDate = row.cells[5].innerText;
        if (lastDonDate.includes("Never")) lastDonDate = "";

        donorForm.querySelector(
          'input[placeholder="Enter donor\'s full name"]',
        ).value = name;
        donorForm.querySelector('input[placeholder="e.g. 011xxxxxxxx"]').value =
          phone;
        donorForm.querySelector('input[placeholder="Age"]').value =
          ageGender[0];
        donorForm.querySelector("select").value = ageGender[1].toLowerCase();
        document.getElementById("donorLastDonation").value = lastDonDate;
        donorForm.querySelectorAll("select")[1].value = bType;

        if (modalTitle) modalTitle.innerText = "Edit Donor Details ✏️";
        modal.classList.add("open");
      };
    });
  }

  // 3. ميزة الفلترة الذكية (تعمل فقط لو العناصر موجودة في الـ HTML)
  function filterTable() {
    const searchValue = searchInput
      ? searchInput.value.toLowerCase().trim()
      : "";
    const bloodValue = filterBloodType
      ? filterBloodType.value.toLowerCase()
      : "all";
    const statusValue = filterStatus ? filterStatus.value.toLowerCase() : "all";

    const rows = tableBody.querySelectorAll("tr");

    rows.forEach((row) => {
      if (row.cells.length < 5) return;

      const name = row.querySelector(".donor-name").innerText.toLowerCase();
      const bloodType = row
        .querySelector(".blood-badge")
        .innerText.toLowerCase();
      const phone = row.cells[4].innerText.toLowerCase();
      const status = row.querySelector(".status-badge").innerText.toLowerCase();

      const matchesSearch =
        name.includes(searchValue) ||
        bloodType.includes(searchValue) ||
        phone.includes(searchValue);
      const matchesBlood =
        bloodValue === "all" || bloodValue === "" || bloodType === bloodValue;
      const matchesStatus =
        statusValue === "all" || statusValue === "" || status === statusValue;

      if (matchesSearch && matchesBlood && matchesStatus) {
        row.style.style = "";
        row.style.display = "";
      } else {
        row.style.display = "none";
      }
    });
  }

  if (searchInput) searchInput.addEventListener("input", filterTable);
  if (filterBloodType) filterBloodType.addEventListener("change", filterTable);
  if (filterStatus) filterStatus.addEventListener("change", filterTable);

  // 4. الـ Modal والـ Steps
  if (openBtn && modal)
    openBtn.onclick = (e) => {
      e.preventDefault();
      editDonorId = null;
      if (modalTitle) modalTitle.innerText = "Register New Donor 🩸";
      modal.classList.add("open");
    };

  if (closeModalBtn && modal)
    closeModalBtn.onclick = () => {
      modal.classList.remove("open");
      resetFormSteps();
    };
  if (nextBtn)
    nextBtn.onclick = () => {
      toggleSteps(false);
    };
  if (prevBtn)
    prevBtn.onclick = () => {
      toggleSteps(true);
    };

  function toggleSteps(isStep1) {
    if (isStep1) {
      if (step2Content) step2Content.classList.remove("active");
      if (step1Content) step1Content.classList.add("active");
      if (step2Indicator) step2Indicator.classList.remove("active");
      if (step1Indicator) step1Indicator.classList.add("active");
    } else {
      if (step1Content) step1Content.classList.remove("active");
      if (step2Content) step2Content.classList.add("active");
      if (step1Indicator) step1Indicator.classList.remove("active");
      if (step2Indicator) step2Indicator.classList.add("active");
    }
  }

  // 5. حفظ البيانات
  if (donorForm) {
    donorForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const fullName = donorForm.querySelector(
        'input[placeholder="Enter donor\'s full name"]',
      ).value;
      const phone = donorForm.querySelector(
        'input[placeholder="e.g. 011xxxxxxxx"]',
      ).value;
      const age = donorForm.querySelector('input[placeholder="Age"]').value;
      const gender = donorForm.querySelector("select").value;
      const lastDonationDate =
        document.getElementById("donorLastDonation").value || null;
      const bloodType = donorForm.querySelectorAll("select")[1].value;

      const donorData = {
        full_name: fullName,
        phone: phone,
        age: parseInt(age),
        gender: gender,
        blood_type: bloodType,
        last_donation_date: lastDonationDate,
      };

      const method = editDonorId ? "PUT" : "POST";
      const url = editDonorId ? `${API_URL}/${editDonorId}` : API_URL;

      fetch(url, {
        method: method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(donorData),
      })
        .then((res) => {
          if (!res.ok)
            return res.json().then((err) => {
              throw err;
            });
          return res.json();
        })
        .then((data) => {
          alert(
            editDonorId
              ? "Donor updated successfully! 🎉"
              : "Donor registered successfully! 🎉",
          );
          modal.classList.remove("open");
          resetFormSteps();
          fetchDonors();
          if (searchInput) searchInput.value = "";
        })
        .catch((err) => {
          alert(err.error || "Something went wrong!");
          console.error(err);
        });
    });
  }

  function resetFormSteps() {
    toggleSteps(true);
    if (donorForm) donorForm.reset();
    editDonorId = null;
  }
});
