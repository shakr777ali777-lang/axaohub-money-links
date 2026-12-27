(function () {
  "use strict";
  var cfg = window.SITE_CONFIG || {};

  /* ---------- تطبيق الإعدادات على الصفحة ---------- */
  document.querySelectorAll("[data-brand]").forEach(function (el) {
    if (cfg.brandName) el.textContent = cfg.brandName;
  });
  document.querySelectorAll("[data-price]").forEach(function (el) {
    var key = el.getAttribute("data-price");
    if (cfg.prices && cfg.prices[key] != null) el.textContent = cfg.prices[key];
  });
  document.querySelectorAll("[data-trial-days]").forEach(function (el) {
    if (cfg.trialDays) el.textContent = cfg.trialDays;
  });

  /* اختيار الخطة من بطاقات الأسعار */
  var planSelect = document.getElementById("planSelect");
  document.querySelectorAll("[data-plan]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (planSelect) planSelect.value = btn.getAttribute("data-plan");
    });
  });

  /* ---------- نموذج الطلب -> رسالة إنستغرام جاهزة (بدون نشر رقم هاتف) ---------- */
  var orderForm = document.getElementById("orderForm");
  var formError = document.getElementById("formError");
  if (orderForm) {
    orderForm.addEventListener("submit", function (e) {
      e.preventDefault();
      formError.textContent = "";
      var store = orderForm.store.value.trim();
      var owner = orderForm.owner.value.trim();
      var phone = orderForm.phone.value.trim();
      var type = orderForm.type.value;
      var plan = orderForm.plan.value;

      if (!store || !owner || !phone) {
        formError.textContent = "فضلاً عبّي الحقول المطلوبة: اسم المتجر، اسمك، ورقم واتساب المتجر.";
        return;
      }
      var ig = String(cfg.sellerInstagram || "sh7ali7777").replace(/^@/, "");
      var priceLine = "";
      if (plan === "الأساسي" && cfg.prices) priceLine = " (" + cfg.prices.basic + "$/شهر)";
      if (plan === "الاحترافي" && cfg.prices) priceLine = " (" + cfg.prices.pro + "$/شهر)";

      var msg =
        "مرحباً، بدي أطلب خدمة " + (cfg.brandName || "مساعد المبيعات الذكي") + " لمتجري.\n" +
        "• اسم المتجر: " + store + "\n" +
        "• اسمي: " + owner + "\n" +
        "• رقم واتساب المتجر: " + phone + "\n" +
        "• نوع المتجر: " + type + "\n" +
        "• الخطة: " + plan + priceLine + "\n" +
        "بانتظار التفاصيل وموعد الإعداد، شكراً.";
      function openInstagram() {
        window.open("https://ig.me/m/" + ig, "_blank");
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(msg).then(function () {
          formError.textContent = "تم نسخ طلبك ✅ الصقه برسالة إنستغرام اللي رح تفتح هلأ.";
          openInstagram();
        }, function () {
          formError.textContent = "انسخ هالطلب وابعتو إنستغرام: " + msg;
          openInstagram();
        });
      } else {
        formError.textContent = "انسخ هالطلب وابعتو إنستغرام: " + msg;
        openInstagram();
      }
    });
  }

  /* ---------- الديمو التفاعلي: محادثة متجر عطور تجريبي ---------- */
  var chatBody = document.getElementById("chatBody");
  var chatChips = document.getElementById("chatChips");
  var chatForm = document.getElementById("chatForm");
  var chatInput = document.getElementById("chatInput");
  var chatReset = document.getElementById("chatReset");
  if (!chatBody) return;

  var state = { step: "start", product: null, name: null, address: null };

  var PRODUCTS = {
    "العطر الأسود": 25,
    "عطر الورد": 18,
    "عطر العود": 40
  };
  var DELIVERY_FEE = 2;

  function scrollChat() { chatBody.scrollTop = chatBody.scrollHeight; }

  function addBubble(text, who) {
    var p = document.createElement("p");
    p.className = "bubble " + who;
    p.textContent = text;
    chatBody.appendChild(p);
    scrollChat();
    return p;
  }

  function botSay(text, chips, delay) {
    var t = document.createElement("p");
    t.className = "bubble out typing";
    t.innerHTML = "<i></i><i></i><i></i>";
    chatBody.appendChild(t);
    scrollChat();
    setTimeout(function () {
      t.remove();
      addBubble(text, "out");
      renderChips(chips || []);
    }, delay || 750);
  }

  function renderChips(chips) {
    chatChips.innerHTML = "";
    chips.forEach(function (label) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "chip";
      b.textContent = label;
      b.addEventListener("click", function () { userSay(label); });
      chatChips.appendChild(b);
    });
  }

  var MAIN_CHIPS = ["كم سعر العطر الأسود؟", "شو عندكم عطور؟", "في توصيل؟", "بدي أطلب"];

  function priceList() {
    return "عندنا حالياً:\n• العطر الأسود 100مل — 25$\n• عطر الورد 100مل — 18$\n• عطر العود الفاخر 50مل — 40$\nأي واحد عجبك؟";
  }

  function startOrder(product) {
    state.product = product || "العطر الأسود";
    state.step = "askName";
    botSay("اختيار حلو 🌹 " + state.product + " سعره " + PRODUCTS[state.product] +
      "$، والتوصيل " + DELIVERY_FEE + "$، والمجموع " + (PRODUCTS[state.product] + DELIVERY_FEE) +
      "$ عند الاستلام.\nاكتب لي اسمك الكريم حتى أثبّت الطلب:", []);
    chatInput.placeholder = "اكتب اسمك…";
    chatInput.focus();
  }

  function handleUser(text) {
    var t = text.trim();

    /* خطوات إتمام الطلب */
    if (state.step === "askName") {
      state.name = t;
      state.step = "askAddress";
      botSay("أهلاً فيك " + state.name + " 🙏\nوهلأ اكتب لي عنوان التوصيل (المدينة والحي وأقرب علامة):", []);
      chatInput.placeholder = "اكتب عنوان التوصيل…";
      return;
    }
    if (state.step === "askAddress") {
      state.address = t;
      state.step = "confirm";
      botSay("تمام، هي ملخص طلبك:\n• المنتج: " + state.product + " — " + PRODUCTS[state.product] + "$\n" +
        "• التوصيل: " + DELIVERY_FEE + "$\n• المجموع عند الاستلام: " + (PRODUCTS[state.product] + DELIVERY_FEE) + "$\n" +
        "• الاسم: " + state.name + "\n• العنوان: " + state.address + "\nأثبّت الطلب؟",
        ["إي، ثبّت الطلب ✅", "لا، بدي غيّر"]);
      chatInput.placeholder = "اكتب رسالتك كأنك زبون…";
      return;
    }
    if (state.step === "confirm") {
      if (/إي|ثبّت|تمام|نعم|اكيد|أكيد/.test(t)) {
        state.step = "done";
        botSay("تم تثبيت طلبك بنجاح ✅\nرقم الطلب: #1042\nرح يوصلك اليوم بين 4 و7 مساءً، والدفع عند الاستلام.\nشكراً لثقتك بمتجر الورد 🌹\n\n— هيك بيخلص الطلب بدون ما صاحب المتجر يرد بنفسه. بدك هيك مساعد لمتجرك؟ اضغط «ابدأ مجاناً» فوق 👆",
          ["جرّب من الأول"]);
      } else {
        state.step = "start";
        botSay("ولا يهمك، لغيت الطلب. شو بتحب تشوف؟", MAIN_CHIPS);
      }
      return;
    }
    if (state.step === "done" && /من الأول|جرّب/.test(t)) { resetChat(); return; }

    /* أسئلة عامة */
    if (/سعر|بكم|قديش|كم/.test(t) && /أسود|اسود/.test(t)) {
      botSay("العطر الأسود 100مل سعره 25$، وثباته ممتاز بيدوم طول اليوم. التوصيل داخل المدينة 2$ وبيوصل اليوم. بدك أطلب لك واحد؟",
        ["بدي أطلب العطر الأسود", "شو عندكم عطور؟", "في توصيل؟"]);
    } else if (/عطور|منتجات|عندكم|تشكيلة/.test(t)) {
      botSay(priceList(), ["بدي أطلب العطر الأسود", "بدي أطلب عطر الورد", "بدي أطلب عطر العود"]);
    } else if (/توصيل|شحن|بيوصل/.test(t)) {
      botSay("إي في توصيل 🚚 داخل المدينة 2$ وبيوصل بنفس اليوم إذا طلبت قبل 6 مساءً، وخارج المدينة 4$ خلال يومين. الدفع عند الاستلام.",
        ["بدي أطلب", "كم سعر العطر الأسود؟"]);
    } else if (/طلب|أطلب|اطلب|بدي واحد|اشتري/.test(t)) {
      var found = null;
      Object.keys(PRODUCTS).forEach(function (name) {
        if (t.indexOf(name.replace("عطر ", "")) !== -1 || t.indexOf(name) !== -1) found = name;
      });
      if (found) startOrder(found);
      else botSay(priceList(), ["بدي أطلب العطر الأسود", "بدي أطلب عطر الورد", "بدي أطلب عطر العود"]);
    } else if (/دفع|كاش|بطاقة|تحويل/.test(t)) {
      botSay("الدفع عند الاستلام نقداً، أو تحويل بنكي إذا بتفضل. شو بتحب تطلب؟", MAIN_CHIPS);
    } else if (/دوام|ساعات|مفتوح|متى/.test(t)) {
      botSay("منستقبل طلبات على واتساب 24 ساعة، والتوصيل من 10 صباحاً حتى 10 مساءً كل أيام الأسبوع.", MAIN_CHIPS);
    } else if (/مرحب|سلام|هلا|أهلا|اهلا/.test(t)) {
      botSay("أهلاً وسهلاً فيك بمتجر الورد للعطور 🌹 كيف بقدر ساعدك اليوم؟", MAIN_CHIPS);
    } else {
      botSay("سؤالك وصلني 👍 بالمثال التجريبي أجوبتي محدودة، بس المساعد الحقيقي بيرد على أسئلة زبائنك حسب منتجات متجرك، وإذا ما عرف الجواب بيحوّل المحادثة إلك فوراً.\nجرّب تسألني عن الأسعار أو التوصيل أو اطلب منتج:", MAIN_CHIPS);
    }
  }

  function userSay(text) {
    if (!text.trim()) return;
    addBubble(text, "in");
    renderChips([]);
    handleUser(text);
  }

  function resetChat() {
    chatBody.innerHTML = "";
    state = { step: "start", product: null, name: null, address: null };
    chatInput.placeholder = "اكتب رسالتك كأنك زبون…";
    botSay("أهلاً وسهلاً فيك بمتجر الورد للعطور 🌹 أنا مساعد المتجر، برد عليك فوراً حتى لو صاحب المتجر نايم. كيف بقدر ساعدك؟", MAIN_CHIPS, 400);
  }

  chatForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var v = chatInput.value;
    chatInput.value = "";
    userSay(v);
  });
  if (chatReset) chatReset.addEventListener("click", resetChat);

  resetChat();
})();
