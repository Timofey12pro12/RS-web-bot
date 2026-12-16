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
  const hour = new Date().getHours();

  if (hour >= 5 && hour < 11) return "Доброе утро";
  if (hour >= 11 && hour < 16) return "Добрый день";
  if (hour >= 16 && hour < 22) return "Добрый вечер";
  return "Доброй ночи";
}
function getTelegramUser() {
  // Inline/menu Mini Apps may receive Telegram initData directly.
  const unsafeUser = tg?.initDataUnsafe?.user;
  if (unsafeUser) return unsafeUser;

  try {
    const raw = tg?.initData || "";
    const encoded = new URLSearchParams(raw).get("user");
    if (encoded) return JSON.parse(encoded);

    // Keyboard-button Mini Apps do not receive initData. The bot supplies
    // display-only profile fields in the per-user WebApp URL instead.
    const params = new URLSearchParams(window.location.search);
    const first_name = params.get("rs_first_name") || "";
    const last_name = params.get("rs_last_name") || "";
    const username = params.get("rs_username") || "";
    const encodedAvatar = params.get("rs_avatar") || "";
    let photo_url = null;

    if (encodedAvatar) {
      let normalized = encodedAvatar.replace(/-/g, "+").replace(/_/g, "/");
      normalized += "=".repeat((4 - normalized.length % 4) % 4);
      photo_url = "data:image/jpeg;base64," + normalized;
    }

    if (first_name || last_name || username || photo_url) {
      return { first_name, last_name, username, photo_url };
    }
    return null;
  } catch (e) {
    console.error("RS profile read error:", e);
    return null;
  }
}
const user = getTelegramUser();
if (user) {
  const displayName = [user.first_name, user.last_name].filter(Boolean).join(" ") || user.username || "Пользователь";
  const handle = user.username ? "@"+user.username : displayName;
  $("username").textContent = handle;
  $("greeting").textContent = `${greeting()}, ${handle}!`;
  if (user.photo_url) $("avatar").src = user.photo_url;

  // If the local RS API is configured, request the largest available
  // Telegram profile photo through the private bot-token-backed proxy.
  const apiBase = String(window.RS_API_BASE_URL || "").replace(/\\/$/, "");
  if (apiBase && tg?.initData) {
    fetch(apiBase + "/api/avatar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ initData: tg.initData })
    })
      .then(async response => {
        if (!response.ok) throw new Error("Avatar API: " + response.status);
        return URL.createObjectURL(await response.blob());
      })
      .then(url => { $("avatar").src = url; })
      .catch(error => console.warn("RS avatar proxy unavailable; using Telegram photo_url:", error));
  }
} else {
  $("username").textContent = "Профиль Telegram не получен";
  $("greeting").textContent = "Добро пожаловать!";
  console.warn("RS: Telegram WebApp user is missing", tg?.initData);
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
