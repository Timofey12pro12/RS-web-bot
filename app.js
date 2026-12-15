const tg = window.Telegram?.WebApp;
tg?.ready();
tg?.expand();

// GitHub Pages is static hosting. Configure config.js with the backend HTTPS origin.
const API = (window.RS_API_BASE_URL || "").replace(/\/$/, "");
const $ = (id) => document.getElementById(id);
let initData = tg?.initData || "";
let path = "";
let captchaToken = "";

function show(id) {
  ["welcome","formPanel","codePanel","donePanel"].forEach(x => $(x).classList.toggle("hidden", x !== id));
  $("error").classList.add("hidden");
}
function showError(message) {
  $("error").textContent = message;
  $("error").classList.remove("hidden");
}
function greeting() {
  const h = new Date().getHours();
  return h < 5 ? "Доброй ночи" : h < 12 ? "Доброго утра" : h < 18 ? "Доброго дня" : h < 23 ? "Доброго вечера" : "Доброй ночи";
}
const user = tg?.initDataUnsafe?.user;
if (user) {
  $("username").textContent = user.username ? "@"+user.username : (user.first_name || "Пользователь");
  $("greeting").textContent = `${greeting()}, ${user.username ? "@"+user.username : user.first_name || ""}!`;
  if (user.photo_url) $("avatar").src = user.photo_url;
}
async function loadCaptcha() {
  if (!API) {
    $("captchaQuestion").textContent = "Сервер регистрации ещё не подключён";
    return;
  }
  try {
    const r = await fetch(`${API}/api/captcha`);
    const d = await r.json();
    captchaToken = d.token;
    $("captchaQuestion").textContent = d.question;
  } catch { $("captchaQuestion").textContent = "Не удалось загрузить проверку"; }
}
$("yes").onclick = () => {
  path = "member";
  $("formTitle").textContent = "Анкета участника RS";
  ["real_name","age","inviter","reason"].forEach(n => $("regForm").elements[n].required = false);
  $("applicantFields").classList.add("hidden");
  show("formPanel"); loadCaptcha();
};
$("no").onclick = () => {
  path = "applicant";
  $("formTitle").textContent = "Заявка на вступление в RS";
  $("applicantFields").classList.remove("hidden");
  ["real_name","age","inviter","reason"].forEach(n => $("regForm").elements[n].required = true);
  show("formPanel"); loadCaptcha();
};
$("refreshCaptcha").onclick = loadCaptcha;
$("regForm").onsubmit = async (e) => {
  e.preventDefault();
  if (!initData) return showError("Откройте Mini App через кнопку в Telegram.");
  if (!API) return showError("Регистрация пока не подключена: ожидается запуск защищённого сервера RS.");
  const f = new FormData(e.target);
  const payload = Object.fromEntries(f.entries());
  payload.path = path;
  payload.captcha_token = captchaToken;
  payload.captcha_answer = $("captchaAnswer").value.trim();
  try {
    const r = await fetch(`${API}/api/send-code`, {
      method:"POST", headers:{"Content-Type":"application/json"},
      body:JSON.stringify({initData,payload})
    });
    const d = await r.json();
    if (!r.ok) throw new Error(d.detail || "Ошибка отправки кода");
    window.registrationEmail = payload.email;
    $("maskedEmail").textContent = d.masked_email;
    show("codePanel");
  } catch(err) { showError(err.message); loadCaptcha(); }
};
$("verifyBtn").onclick = async () => {
  if (!API) return showError("Сервер регистрации ещё не подключён.");
  try {
    const r = await fetch(`${API}/api/verify`, {
      method:"POST", headers:{"Content-Type":"application/json"},
      body:JSON.stringify({initData,code:$("emailCode").value.trim()})
    });
    const d = await r.json();
    if (!r.ok) throw new Error(d.detail || "Ошибка подтверждения");
    show("donePanel");
  } catch(err) { showError(err.message); }
};