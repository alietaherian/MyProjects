const toastListeners = new Set();
const confirmListeners = new Set();

const emitToast = (toast) => {
  toastListeners.forEach((fn) => fn(toast));
};

export const subscribeToasts = (fn) => {
  toastListeners.add(fn);
  return () => toastListeners.delete(fn);
};

export const subscribeConfirm = (fn) => {
  confirmListeners.add(fn);
  return () => confirmListeners.delete(fn);
};

const push = (type, message) => {
  if (!message) return;
  emitToast({
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    type,
    message: String(message),
  });
};

export const notify = {
  success: (message) => push("success", message),
  error: (message) => push("error", message),
  warning: (message) => push("warning", message),
  info: (message) => push("info", message),
};

export const confirmDialog = ({
  title,
  text = "",
  confirmText = "تأیید",
  cancelText = "انصراف",
  tone = "danger",
} = {}) =>
  new Promise((resolve) => {
    if (!confirmListeners.size) {
      resolve(false);
      return;
    }
    confirmListeners.forEach((fn) =>
      fn({
        title: title || "تأیید",
        text,
        confirmText,
        cancelText,
        tone,
        resolve,
      })
    );
  });
