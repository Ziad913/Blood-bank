// js/login.js
console.log("Login Validator Active & Connected to Python! 🔑");

const LOGIN_API_URL = "https://ziad931.pythonanywhere.com/api/login";

document.addEventListener("DOMContentLoaded", () => {
  // التقاط الفورم (تأكد إن الفورم في صفحة index.html واخد id="loginForm" أو هو الفورم الوحيد)
  const loginForm =
    document.getElementById("loginForm") || document.querySelector("form");

  if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault(); // منع الصفحة من الريفرش تلقائياً

      // سحب القيم من خانات الإدخال
      const usernameInput = loginForm.querySelector('input[type="text"]').value;
      const passwordInput = loginForm.querySelector(
        'input[type="password"]',
      ).value;

      // تجهيز البيانات لإرسالها للبايثون
      const credentials = {
        username: usernameInput,
        password: passwordInput,
      };

      // ضرب الـ API للتحقق من الحساب
      fetch(LOGIN_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials),
      })
        .then((res) => {
          if (!res.ok) {
            return res.json().then((err) => {
              throw err;
            });
          }
          return res.json();
        })
        .then((data) => {
          // 🔥 السطر السحري: حفظ اسم المستخدم اللي نجح في تسجيل الدخول حالياً
          localStorage.setItem("username", data.username);

          alert("Welcome Back! Loading system... 🎉");

          // التوجيه لصفحة الـ Dashboard بعد النجاح
          window.location.href = "page/dashboard.html";
        })
        .catch((err) => {
          // لو الباسورد غلط أو اليوزر مش موجود
          alert(err.error || "Wrong username or password!");
          console.error(err);
        });
    });
  }
});
