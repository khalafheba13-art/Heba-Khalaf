
/* =========================================
   1. إعداد قاعدة البيانات Supabase
========================================= */

// استبدل القيم دي ببيانات مشروعك من Supabase
const SUPABASE_URL = "https://vrgbtnzzqzvdqziplfgl.supabase.co"
const SUPABASE_ANON_KEY = "sb_publishable__TJNVB8hgLzfMzjkY9bWuw_mzaE9vAQ"
const isConfigured =
  SUPABASE_URL.startsWith("https://") &&
  !SUPABASE_URL.includes("ضع_") &&
  SUPABASE_ANON_KEY.length > 30 &&
  !SUPABASE_ANON_KEY.includes("ضع_");

const supabaseClient =
  isConfigured && window.supabase
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : null;


/* =========================================
   2. عناصر الصفحة
========================================= */

const get = (id) => document.getElementById(id);

const messageForm = get("messageForm");
const senderName = get("senderName");
const messageText = get("messageText");
const sendButton = get("sendButton");
const formStatus = get("formStatus");
const charCount = get("charCount");

const music = get("birthdayMusic");
const musicToggle = get("musicToggle");

const adminGate = get("adminGate");
const loginForm = get("loginForm");
const loginStatus = get("loginStatus");
const loginButton = get("loginButton");
const inbox = get("inbox");
const messagesList = get("messagesList");


/* =========================================
   3. رسائل الحالة
========================================= */

function showStatus(element, message, isError = false) {
  if (!element) return;

  element.textContent = message;
  element.classList.toggle("error", isError);
}


/* =========================================
   4. عداد الحروف
========================================= */

messageText.addEventListener("input", () => {
  charCount.textContent =
    `${messageText.value.length} / 1200`;
});


/* =========================================
   5. إرسال رسالة تهنئة لهبة
========================================= */

messageForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!supabaseClient) {
    showStatus(
      formStatus,
      "قاعدة البيانات غير متصلة حاليًا. راجع إعدادات Supabase.",
      true
    );
    return;
  }

  const name = senderName.value.trim();
  const message = messageText.value.trim();

  if (!name || !message) {
    showStatus(
      formStatus,
      "من فضلك اكتب اسمك ورسالتك.",
      true
    );
    return;
  }

  sendButton.disabled = true;
  sendButton.textContent = "جاري إرسال رسالتك...";

  showStatus(formStatus, "");

  try {
    const { error } = await supabaseClient
      .from("birthday_messages")
      .insert([
        {
          sender_name: name,
          message: message
        }
      ]);

    if (error) throw error;

    messageForm.reset();
    charCount.textContent = "0 / 1200";

    showStatus(
      formStatus,
      "وصلت رسالتك لهبة بنجاح! شكرًا على الكلمة الحلوة 💜"
    );

  } catch (error) {
    console.error("Message error:", error);

    showStatus(
      formStatus,
      "حصلت مشكلة أثناء إرسال الرسالة. حاول مرة تانية.",
      true
    );

  } finally {
    sendButton.disabled = false;
    sendButton.textContent = "إرسال التهنئة ♡";
  }
});


/* =========================================
   6. تشغيل وإيقاف الموسيقى
========================================= */

musicToggle.addEventListener("click", async () => {
  try {
    if (music.paused) {
      await music.play();

      get("musicIcon").textContent = "♫";
      get("musicLabel").textContent = "إيقاف الموسيقى";

      musicToggle.setAttribute("aria-pressed", "true");

    } else {
      music.pause();

      get("musicIcon").textContent = "♫";
      get("musicLabel").textContent = "شغّلي الموسيقى";

      musicToggle.setAttribute("aria-pressed", "false");
    }

  } catch (error) {
    console.error(error);

    showStatus(
      formStatus,
      "تأكدي من وجود ملف music.mp3 داخل مجلد الموقع.",
      true
    );
  }
});


/* =========================================
   7. فتح وإغلاق المفاجأة
========================================= */

const surpriseToggle = get("surpriseToggle");
const surprisePanel = get("surprisePanel");

surpriseToggle.addEventListener("click", () => {

  const isOpening = surprisePanel.hidden;

  surprisePanel.hidden = !isOpening;

  surpriseToggle.textContent = isOpening
    ? "اقفلي الرسالة ✦"
    : "افتحي مفاجأتك ♡";

  surpriseToggle.setAttribute(
    "aria-expanded",
    String(isOpening)
  );

  if (isOpening) {
    setTimeout(() => {
      surprisePanel.scrollIntoView({
        behavior: "smooth",
        block: "center"
      });
    }, 100);
  }
});


/* =========================================
   8. صندوق رسائل هبة الخاص
========================================= */

// افتحي الموقع باستخدام الرابط:
// yourwebsite.com/#heba-admin

function openAdmin() {
  const isOpen = location.hash === "#heba-admin";

  adminGate.classList.toggle("open", isOpen);

  if (!isOpen) {
    adminGate.setAttribute("aria-hidden", "true");
  } else {
    adminGate.setAttribute("aria-hidden", "false");
  }
}

window.addEventListener("hashchange", openAdmin);
openAdmin();


/* =========================================
   9. إغلاق صندوق الرسائل
========================================= */

get("closeAdmin").addEventListener("click", () => {

  history.replaceState(
    null,
    "",
    location.pathname + location.search
  );

  openAdmin();
});


/* =========================================
   10. تحميل رسائل الأصدقاء
========================================= */

async function loadPrivateMessages() {

  if (!supabaseClient) return;

  messagesList.innerHTML = "";

  const { data, error } = await supabaseClient
    .from("birthday_messages")
    .select("id, sender_name, message, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    console.error(error);

    messagesList.textContent =
      "تعذر تحميل الرسائل. راجعي إعدادات قاعدة البيانات.";

    return;
  }

  get("inboxCount").textContent =
    `إجمالي الرسائل: ${data.length}`;

  if (!data.length) {
    messagesList.textContent =
      "لسه مفيش رسائل… أول رسالة حلوة جاية في الطريق 💌";

    return;
  }

  data.forEach((item) => {

    const card = document.createElement("article");
    card.className = "message-item";

    const name = document.createElement("strong");
    name.textContent = item.sender_name;

    const date = document.createElement("time");
    date.textContent = new Date(
      item.created_at
    ).toLocaleString("ar-EG");

    const message = document.createElement("p");
    message.textContent = item.message;

    card.append(name, date, message);

    messagesList.appendChild(card);
  });
}


/* =========================================
   11. تسجيل دخول هبة
========================================= */



/* =========================================
   12. تسجيل الخروج
========================================= */

get("logoutButton").addEventListener("click", async () => {

  if (!supabaseClient) return;

  await supabaseClient.auth.signOut();

  inbox.hidden = true;
  loginForm.hidden = false;

  loginForm.reset();

  showStatus(loginStatus, "تم تسجيل الخروج.");
});


/* =========================================
   13. شريط تقدم النزول
========================================= */



/* =========================================
   11. تسجيل دخول هبة والتحقق من صلاحية الأدمن
========================================= */

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!supabaseClient) {
    showStatus(loginStatus, "إعداد Supabase غير مكتمل.", true);
    return;
  }

  loginButton.disabled = true;
  showStatus(loginStatus, "جاري التحقق من البيانات...");

  try {
    // تسجيل الدخول
    const { data, error } = await supabaseClient.auth.signInWithPassword({
      email: get("adminEmail").value.trim(),
      password: get("adminPassword").value
    });

    if (error) throw error;

    // التأكد من أن الحساب مسموح له بدخول لوحة الإدارة
    const userId = data.user.id;

    const { data: admin, error: adminError } = await supabaseClient
      .from("birthday_admins")
      .select("user_id")
      .eq("user_id", userId)
      .maybeSingle();

    if (adminError) throw adminError;

    if (!admin) {
      await supabaseClient.auth.signOut();
      throw new Error("تم تسجيل الدخول، لكن الحساب غير مصرح له بدخول لوحة الإدارة.");
    }

    // فتح صندوق الرسائل
    loginForm.hidden = true;
    inbox.hidden = false;

    showStatus(loginStatus, "");

    await loadPrivateMessages();

  } catch (error) {
    console.error("Admin login error:", error);

    showStatus(
      loginStatus,
      "سبب المشكلة: " + (error.message || "خطأ غير معروف"),
      true
    );

  } finally {
    loginButton.disabled = false;
  }
});






const pageProgress = get("pageProgress");

function updatePageProgress() {

  const scrollable =
    document.documentElement.scrollHeight - window.innerHeight;

  const progress = scrollable > 0
    ? (window.scrollY / scrollable) * 100
    : 0;

  pageProgress.style.width =
    `${Math.min(100, Math.max(0, progress))}%`;
}

window.addEventListener(
  "scroll",
  updatePageProgress,
  { passive: true }
);

window.addEventListener("resize", updatePageProgress);

updatePageProgress();


/* =========================================
   14. ظهور الأقسام أثناء النزول
========================================= */

const revealItems = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {

  const observer = new IntersectionObserver(
    (entries) => {

      entries.forEach((entry) => {

        if (entry.isIntersecting) {

          entry.target.animate(
            [
              {
                opacity: 0.5,
                transform: "translateY(18px)"
              },
              {
                opacity: 1,
                transform: "translateY(0)"
              }
            ],
            {
              duration: 700,
              easing: "ease-out",
              fill: "none"
            }
          );

          observer.unobserve(entry.target);
        }
      });

    },
    { threshold: 0.12 }
  );

  revealItems.forEach((item) => observer.observe(item));
}
