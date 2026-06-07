document.addEventListener("DOMContentLoaded", () => {
  // 🌟 [قسم رقم 0.1]: تحديث اسم الأدمن في الـ Sidebar لايف بناءً على الـ localStorage
  const loggedInUser = localStorage.getItem("username") || "Admin";
  const sidebarName = document.getElementById("sidebarAdminName");
  if (sidebarName) {
    sidebarName.textContent = loggedInUser;
  }

  // 🌟 [قسم رقم 0.2]: جلب وعرض اسم الأدمن الحالي تلقائياً جوة خانة الإدخال
  const txtAdminName = document.getElementById("adminName");
  if (txtAdminName) {
    txtAdminName.value = loggedInUser;
  }

  // 1. تحديث التاريخ تلقائياً
  const dateElement = document.getElementById("currentDate");
  if (dateElement) {
    const options = {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    };
    dateElement.innerHTML = `📅 ${new Date().toLocaleDateString("en-US", options)}`;
  }

  // 2. جلب عدد الإنذارات الفعلي للجرس
  fetch("https://ziad931.pythonanywhere.com/api/alerts")
    .then((res) => res.json())
    .then((alerts) => {
      const badge = document.getElementById("alertsCount");
      if (badge) badge.textContent = alerts.length;
    })
    .catch((err) => console.log("Alerts error:", err));

  // 3. زرار تحديث الحساب الحالي (Profile & Password)
  const btnUpdateProfile = document.getElementById("btnUpdateProfile");
  if (btnUpdateProfile) {
    btnUpdateProfile.addEventListener("click", () => {
      const name = document.getElementById("adminName").value.trim();
      const currentPass = document.getElementById("currentPassword").value;
      const newPass = document.getElementById("newPassword").value;
      const confirmPass = document.getElementById("confirmPassword").value;

      if (!name) {
        alert("Name cannot be empty! ⚠️");
        return;
      }

      const currentLoggedInUser = localStorage.getItem("username") || "admin";

      const updateData = {
        name: name,
        current_username: currentLoggedInUser,
      };

      if (currentPass || newPass || confirmPass) {
        if (!currentPass || !newPass || !confirmPass) {
          alert("To change password, please fill all password fields! ⚠️");
          return;
        }
        if (newPass !== confirmPass) {
          alert("New password and confirmation do not match! ❌");
          return;
        }
        updateData.current_password = currentPass;
        updateData.new_password = newPass;
      }

      console.log("Sending Profile Update:", updateData);

      fetch("https://ziad931.pythonanywhere.com/api/settings/update-profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updateData),
      })
        .then((res) =>
          res.json().then((data) => ({ status: res.status, body: data })),
        )
        .then((res) => {
          if (res.status !== 200)
            throw new Error(res.body.error || "Failed to update");

          alert(
            "Profile Updated Successfully! 🚀\nIf you changed the username or password, please use the new ones on next login.",
          );

          localStorage.setItem("username", name);

          // تحديث اسم الـ Sidebar فوراً في نفس اللحظة بدون ريفريش
          if (sidebarName) sidebarName.textContent = name;

          document.getElementById("currentPassword").value = "";
          document.getElementById("newPassword").value = "";
          document.getElementById("confirmPassword").value = "";
        })
        .catch((err) => alert(`❌ Error: ${err.message}`));
    });
  }

  // 4. زرار إضافة أدمن جديد (Add New Admin) - نسخة الطوارئ الذكية
  const btnAddAdmin = document.getElementById("btnAddAdmin");
  if (btnAddAdmin) {
    btnAddAdmin.addEventListener("click", () => {
      const newName = document.getElementById("newAdminName")
        ? document.getElementById("newAdminName").value.trim()
        : "";

      const emailInput = document.getElementById("newAdminEmail");
      const newEmail =
        emailInput && emailInput.value.trim()
          ? emailInput.value.trim()
          : `${newName || "admin"}_${Date.now()}@blood.com`;

      const newPass = document.getElementById("newAdminPassword")
        ? document.getElementById("newAdminPassword").value
        : "";

      if (!newName || !newPass) {
        alert("Please fill Username and Password fields! ⚠️");
        return;
      }

      const newAdminData = {
        name: newName,
        email: newEmail,
        password: newPass,
      };

      console.log("Sending New Admin Data:", newAdminData);

      fetch("https://ziad931.pythonanywhere.com/api/settings/add-admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newAdminData),
      })
        .then((res) =>
          res.json().then((data) => ({ status: res.status, body: data })),
        )
        .then((res) => {
          if (res.status !== 201)
            throw new Error(res.body.error || "Failed to add admin");

          alert(`Admin (${newName}) Added Successfully! 🎉`);

          if (document.getElementById("newAdminName"))
            document.getElementById("newAdminName").value = "";
          if (document.getElementById("newAdminEmail"))
            document.getElementById("newAdminEmail").value = "";
          if (document.getElementById("newAdminPassword"))
            document.getElementById("newAdminPassword").value = "";
        })
        .catch((err) => alert(`❌ Error: ${err.message}`));
    });
  }
});
