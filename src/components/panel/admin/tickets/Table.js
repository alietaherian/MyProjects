// DataTable.js (Table.js) کامل
"use client";
import React, { useState } from "react";
import styles from "./table.module.css";
import mobile from "@/styles/p-admin/adminMobile.module.css";
import { notify, confirmDialog } from "@/lib/client/notify";
import { useRouter } from "next/navigation";
import { FiChevronLeft, FiCornerUpLeft } from "react-icons/fi";
import AnswerTicketModal from "@/components/panel/admin/tickets/AnswerTicketModal";
import ViewTicketModal from "@/components/panel/admin/tickets/ViewTicketModal";
import { faNum } from "@/lib/format/faNumber";

export default function DataTable({ tickets: initialTickets, title }) {
  const [tickets, setTickets] = useState(initialTickets);
  const [expandedRows, setExpandedRows] = useState(new Set());
  const [isAnswerModalOpen, setIsAnswerModalOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [viewedTicket, setViewedTicket] = useState(null);
  const router = useRouter();

  const toggleExpand = (id) => {
    setExpandedRows((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const banUser = async (userEmail, userPhone) => {
    if ((!userEmail || !userEmail.trim()) && (!userPhone || !userPhone.trim())) {
      return notify.error("حداقل ایمیل یا شماره تماس کاربر موجود نیست");
    }
    const ok = await confirmDialog({
      title: "بن کاربر",
      text: "آیا از بن این کاربر اطمینان دارید؟",
      confirmText: "آره",
      cancelText: "نه",
    });
    if (ok) {
      try {
        const res = await fetch("/api/p-admin/tickets/ban", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: userEmail, phone: userPhone }),
        });
        const data = await res.json();
        if (res.ok) {
          notify.success("کاربر با موفقیت بن شد");
          router.refresh();
        } else {
          notify.error(data.message || "عملیات با خطا مواجه شد");
        }
      } catch (err) {
        notify.error("خطا در ارتباط با سرور");
      }
    }
  };

  const openAnswerModal = (ticket) => {
    setSelectedTicket(ticket);
    setIsAnswerModalOpen(true);
  };
  const closeAnswerModal = () => {
    setSelectedTicket(null);
    setIsAnswerModalOpen(false);
  };

  const openViewModal = (ticket) => {
    setViewedTicket(ticket);
    setIsViewModalOpen(true);
  };
  const closeViewModal = () => {
    setViewedTicket(null);
    setIsViewModalOpen(false);
  };

  // تابع به‌روزرسانی پس از ثبت پاسخ
  const handleAnswerAdded = (newAnswer) => {
    setTickets((prev) =>
      prev.map((ticket) => {
        if (ticket._id === selectedTicket._id) {
          return {
            ...ticket,
            hasAnswer: true,
            answers: [...(ticket.answers || []), newAnswer],
          };
        }
        return ticket;
      })
    );
  };

  const getTicketStatus = (ticket) => {
    if (!ticket.answers || ticket.answers.length === 0) return "در انتظار";
    return "پاسخ داده شده";
  };

  const getStatusClass = (ticket) => {
    const status = getTicketStatus(ticket);
    if (status === "پاسخ داده شده") return styles.statusDone;
    return styles.statusPending;
  };

  return (
    <div>
      <div>
        <h1 className={`${styles.title} ${mobile.heading}`}>
          <span>{title}</span>
        </h1>
      </div>
      <div className={`${styles.table_container} ${mobile.stack}`}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>شناسه</th>
              <th>کاربر</th>
              <th>عنوان</th>
              <th>دپارتمان</th>
              <th>وضعیت</th>
              <th>مشاهده</th>
              <th>پاسخ</th>
              <th>بن</th>
            </tr>
          </thead>
          <tbody>
            {tickets.map((ticket, index) => {
              const hasAnswers = ticket.answers && ticket.answers.length > 0;
              const isExpanded = expandedRows.has(ticket._id);
              return (
                <React.Fragment key={ticket._id}>
                  <tr>
                    <td data-label="شناسه">{faNum(index + 1)}</td>
                    <td data-label="کاربر">{ticket.user?.name || "---"}</td>
                    <td data-label="عنوان">
                      <div className={styles.titleCell}>
                        {hasAnswers && (
                          <span
                            className={`${styles.expandIcon} ${isExpanded ? styles.expanded : ""}`}
                            onClick={() => toggleExpand(ticket._id)}
                          >
                            <FiChevronLeft />
                          </span>
                        )}
                        {ticket.title}
                      </div>
                    </td>
                    <td data-label="دپارتمان">{ticket.department?.title || "---"}</td>
                    <td data-label="وضعیت">
                      <span className={getStatusClass(ticket)}>
                        {getTicketStatus(ticket)}
                      </span>
                    </td>
                    <td data-label="مشاهده">
                      <button type="button" className={styles.edit_btn} onClick={() => openViewModal(ticket)}>
                        مشاهده
                      </button>
                    </td>
                    <td data-label="پاسخ">
                      <button type="button" className={styles.delete_btn} onClick={() => openAnswerModal(ticket)}>
                        پاسخ
                      </button>
                    </td>
                    <td data-label="بن">
                      <button type="button" className={styles.delete_btn} onClick={() => banUser(ticket.user?.email || "", ticket.user?.phone || "")}>
                        بن
                      </button>
                    </td>
                  </tr>
                  {ticket.answers?.map((answer) => (
                    <tr
                      key={answer._id}
                      data-answer=""
                      data-open={isExpanded ? "1" : undefined}
                      className={`${styles.answerRow} ${isExpanded ? styles.expanded : ""}`}
                    >
                      <td></td>
                      <td data-label="پاسخ‌دهنده">{answer.user?.name || "---"}</td>
                      <td className={styles.answerCell} data-label="متن پاسخ">
                        <div className={styles.answerTitleContainer}>
                          <FiCornerUpLeft className={styles.replyIcon} />
                          <span className={styles.answerText}>{answer.body.substring(0, 60)}...</span>
                        </div>
                      </td>
                      <td data-label="دپارتمان">{answer.department?.title || "---"}</td>
                      <td data-label="وضعیت"><span className={styles.statusAnswer}>پاسخ</span></td>
                      <td data-label="مشاهده">
                        <button type="button" className={styles.edit_btn} onClick={() => openViewModal(answer)}>
                          مشاهده
                        </button>
                      </td>
                      <td></td>
                      <td></td>
                    </tr>
                  ))}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      {isAnswerModalOpen && (
        <AnswerTicketModal
          ticket={selectedTicket}
          onClose={closeAnswerModal}
          onAnswerAdded={handleAnswerAdded}
        />
      )}

      {isViewModalOpen && (
        <ViewTicketModal ticket={viewedTicket} onClose={closeViewModal} />
      )}
    </div>
  );
}