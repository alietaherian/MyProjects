const axios = require("axios");

// ایجاد نمونهٔ axios با baseURL زرین‌پال
const zarinpal = axios.create({
  baseURL: process.env.ZARINPAL_API_BASE_URL,   // https://sandbox.zarinpal.com/pg/v4/payment
  headers: { "Content-Type": "application/json" },
});

/**
 * ایجاد یک درخواست پرداخت جدید در زرین‌پال
 * @param {object} params
 * @param {number} params.amountInRial   – مبلغ به ریال
 * @param {string} params.mobile         – شماره موبایل (اختیاری)
 * @param {string} params.description    – توضیحات پرداخت
 * @returns {Promise<{success: boolean, authority?: string, paymentUrl?: string, code?: number, message?: string}>}
 */
async function createPayment({ amountInRial, mobile = "", description }) {
  // اعتبارسنجی ساده
  if (!amountInRial || amountInRial <= 0) {
    return {
      success: false,
      message: "مبلغ پرداختی باید عددی مثبت (به ریال) باشد",
    };
  }
  if (!description || !description.trim()) {
    return {
      success: false,
      message: "توضیحات پرداخت الزامی است",
    };
  }

  try {
    const response = await zarinpal.post("/request.json", {
      merchant_id: process.env.ZARINPAL_PAYMENT_MERCHANT_ID,
      amount: amountInRial,
      description: description.trim(),
      callback_url: process.env.ZARINPAL_PAYMENT_CALLBACK_URL,
      metadata: {
        mobile: mobile || undefined,
      },
    });

    const { data } = response.data;   // زرین‌پال نتیجه را در data.data می‌دهد

    if (data.code === 100) {
      // پرداخت با موفقیت ایجاد شد
      const authority = data.authority;
      const paymentUrl = `https://sandbox.zarinpal.com/pg/StartPay/${authority}`;

      return {
        success: true,
        authority,
        paymentUrl,
        message: "درخواست پرداخت با موفقیت ایجاد شد",
      };
    } else {
      // خطای سمت زرین‌پال (کد ناموفق)
      return {
        success: false,
        code: data.code,
        message: data.message || `خطای زرین‌پال با کد ${data.code}`,
      };
    }
  } catch (err) {
    // خطای شبکه یا پاسخ غیرمنتظره
    console.error("Zarinpal createPayment error:", err.response?.data || err.message);
    return {
      success: false,
      message: "خطا در ارتباط با درگاه پرداخت",
    };
  }
}

/**
 * تأیید پرداخت (پس از بازگشت از درگاه)
 * @param {object} params
 * @param {number} params.amountInRial – مبلغ اصلی به ریال
 * @param {string} params.authority    – شناسه authority برگشتی از زرین‌پال
 * @returns {Promise<{success: boolean, refID?: number, code?: number, message?: string}>}
 */
async function verifyPayment({ amountInRial, authority }) {
  if (!amountInRial || !authority) {
    return {
      success: false,
      message: "مبلغ و authority الزامی هستند",
    };
  }

  try {
    const response = await zarinpal.post("/verify.json", {
      merchant_id: process.env.ZARINPAL_PAYMENT_MERCHANT_ID,
      amount: amountInRial,
      authority,
    });

    const { data } = response.data;

    if (data.code === 100 || data.code === 101) {
      // پرداخت موفق
      return {
        success: true,
        refID: data.ref_id,
        message: "پرداخت با موفقیت تأیید شد",
      };
    } else {
      // پرداخت ناموفق
      return {
        success: false,
        code: data.code,
        message: data.message || `خطای تأیید پرداخت با کد ${data.code}`,
      };
    }
  } catch (err) {
    console.error("Zarinpal verifyPayment error:", err.response?.data || err.message);
    return {
      success: false,
      message: "خطا در ارتباط با درگاه پرداخت",
    };
  }
}

module.exports = {
  createPayment,
  verifyPayment,
};