"use client";
import { useEffect, useState } from "react";
import {
  TbAlertTriangle,
  TbCheck,
  TbInfoCircle,
  TbX,
} from "react-icons/tb";
import { subscribeConfirm, subscribeToasts } from "@/lib/client/notify";
import styles from "./notify.module.css";

const ICONS = {
  success: TbCheck,
  error: TbX,
  warning: TbAlertTriangle,
  info: TbInfoCircle,
};

const DURATIONS = {
  success: 3200,
  error: 4200,
  warning: 3800,
  info: 3400,
};

export default function NotifyHost() {
  const [toasts, setToasts] = useState([]);
  const [dialog, setDialog] = useState(null);

  useEffect(() => {
    const unsubToast = subscribeToasts((toast) => {
      setToasts((prev) => [toast, ...prev.slice(0, 4)]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== toast.id));
      }, DURATIONS[toast.type] || 3500);
    });
    const unsubConfirm = subscribeConfirm((next) => {
      setDialog(next);
    });
    return () => {
      unsubToast();
      unsubConfirm();
    };
  }, []);

  const closeToast = (id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  };

  const closeDialog = (value) => {
    dialog?.resolve(value);
    setDialog(null);
  };

  return (
    <>
      <div className={styles.stack} aria-live="polite">
        {toasts.map((toast) => {
          const Icon = ICONS[toast.type] || TbInfoCircle;
          return (
            <div
              key={toast.id}
              className={`${styles.toast} ${styles[toast.type]}`}
              role="status"
            >
              <span className={styles.icon}>
                <Icon />
              </span>
              <p>{toast.message}</p>
              <button
                type="button"
                className={styles.close}
                onClick={() => closeToast(toast.id)}
                aria-label="بستن"
              >
                <TbX />
              </button>
            </div>
          );
        })}
      </div>

      {dialog && (
        <div className={styles.overlay} onClick={() => closeDialog(false)}>
          <div
            className={styles.modal}
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <h3>{dialog.title}</h3>
            {dialog.text ? <p>{dialog.text}</p> : null}
            <div className={styles.actions}>
              {dialog.cancelText ? (
                <button type="button" onClick={() => closeDialog(false)}>
                  {dialog.cancelText}
                </button>
              ) : null}
              <button
                type="button"
                className={
                  dialog.tone === "danger" ? styles.danger : styles.primary
                }
                onClick={() => closeDialog(true)}
              >
                {dialog.confirmText}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
