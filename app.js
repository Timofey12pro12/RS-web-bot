const tg = window.Telegram?.WebApp;
tg?.ready();
tg?.expand();

const $ = (id) => document.getElementById(id);
let path = "";
let captchaImage = "";
const CAPTCHA_IMAGES = [
  "1a64e3604324306f2f38635e.svg",
  "267a453c48a1a634ad9e2b50.svg",
  "460637a908e51170abf9cb8b.svg",
  "5749d7e3da05ac2588d4de88.svg",
  "5e47357f91e9dee23d8efb31.svg",
  "9d8eeecb19ef04380d2047dc.svg",
  "a3b7b4dd9736bc912b7cd24f.svg",
  "ab45f6f12a90274ba98af5bc.svg",
  "ca7ee0023efd75f7e234aa36.svg",
  "d1c050c1f7b514887e42775d.svg"
];

function show(id) {
  ["welcome","formPanel","codePanel","donePanel"].forEach(x => $(x)?.classList.toggle("hidden", x !== id));
  $("error")?.classList.add("hidden");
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
function loadCaptcha() {
  captchaImage = CAPTCHA_IMAGES[Math.floor(Math.random() * CAPTCHA_IMAGES.length)];
  $("captchaImage").src = `captcha/${captchaImage}`;
  $("captchaQuestion").textContent = "Введите 6 цифр с изображения";
  $("captchaAnswer").value = "";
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
$("regForm").onsubmit = (e) => {
  e.preventDefault();
  if (!tg || typeof tg.sendData !== "function") return showError("Откройте приложение через кнопку регистрации в чате с ботом.");
  if (!$("consent").checked) return showError("Необходимо подтвердить согласие.");
  const payload = Object.fromEntries(new FormData(e.target).entries());
  payload.path = path;
  payload.captcha_image = captchaImage;
  payload.captcha_answer = $("captchaAnswer").value.trim();
  if (!/^\d{6}$/.test(payload.captcha_answer)) return showError("Введите все 6 цифр с изображения.");
  tg.sendData(JSON.stringify({type:"rs_registration", payload}));
  $("captchaQuestion").textContent = "Анкета отправлена боту. Вернитесь в чат для продолжения.";
};
