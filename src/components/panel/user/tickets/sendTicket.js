"use client";
import React, { useEffect, useState } from "react";
import styles from "@/styles/p-user/sendTicket.module.css";
import Link from "next/link";
import { IoIosSend } from "react-icons/io";
import { notify } from "@/lib/client/notify";
import FieldError from "@/components/ui/form/FieldError";
import { useRouter } from "next/navigation";
import ButtonDots from "@/components/ui/loader/ButtonDots";
import PanelSelect from "@/components/ui/form/PanelSelect";

function SendTicket() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [departments, setDepartments] = useState([]);
  const [subDepartments, setSubDepartments] = useState([]);
  const [departmentID, setDepartmentID] = useState(-1);
  const [subDepartmentID, setSubDepartmentID] = useState(-1);
  const [priority, setPriority] = useState(-1);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const getDepartments = async () => {
      const res = await fetch("/api/departments");
      const data = await res.json();
      setDepartments([...data]);
    };
    getDepartments();
  }, []);

  useEffect(() => {
    if (departmentID !== -1 && departmentID) {
      const getSubDepartments = async () => {
        try {
          const res = await fetch(`/api/departments/sub/${departmentID}`);
          if (res.status === 200) {
            const data = await res.json();
            setSubDepartments(data);
          } else {
            setSubDepartments([]);
          }
        } catch (err) {
          setSubDepartments([]);
        }
      };
      getSubDepartments();
    } else {
      setSubDepartments([]);
    }
  }, [departmentID]);

  const sendTicket = async () => {
    const nextErrors = {};
    if (departmentID === -1 || !departmentID) nextErrors.department = "یک دپارتمان انتخاب کنید";
    if (subDepartmentID === -1 || !subDepartmentID) nextErrors.subDepartment = "نوع تیکت را انتخاب کنید";
    if (!title.trim()) nextErrors.title = "عنوان تیکت را وارد کنید";
    if (priority === -1) nextErrors.priority = "سطح اولویت را انتخاب کنید";
    if (!body.trim()) nextErrors.body = "محتوای تیکت را وارد کنید";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const ticket = {
      title,
      body,
      department: departmentID,
      subDepartment: subDepartmentID,
      priority,
    };

    setLoading(true);
    try {
      const res = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(ticket),
      });

      if (res.status === 201) {
        notify.success("تیکت شما با موفقیت ثبت شد");
        router.refresh();
        router.push("/p-user/tickets");
      } else {
        const data = await res.json().catch(() => ({}));
        notify.error(data.message || "خطایی در ثبت تیکت رخ داد");
      }
    } catch (err) {
      notify.error("خطا در ارتباط با سرور");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className={styles.container}>
      <h1 className={styles.title}>
        <span>ارسال تیکت جدید</span>
        <Link href="/p-user/tickets">همه تیکت ها</Link>
      </h1>

      <div className={styles.content}>
        <div className={styles.group}>
          <label>دپارتمان را انتخاب کنید:</label>
          <PanelSelect
            aria-label="دپارتمان"
            value={departmentID}
            onChange={(next) => {
              setDepartmentID(next);
              setSubDepartmentID(-1);
            }}
            options={[
              { value: -1, label: "لطفا دپارتمان را انتخاب نمایید" },
              ...departments.map((department) => ({
                value: department._id,
                label: department.title,
              })),
            ]}
          />
          <FieldError>{errors.department}</FieldError>
        </div>
        <div className={styles.group}>
          <label>نوع تیکت را انتخاب کنید:</label>
          <PanelSelect
            aria-label="نوع تیکت"
            value={subDepartmentID}
            onChange={setSubDepartmentID}
            options={[
              { value: -1, label: "لطفا یک مورد را انتخاب نمایید" },
              ...subDepartments.map((subDepartment) => ({
                value: subDepartment._id,
                label: subDepartment.title,
              })),
            ]}
          />
          <FieldError>{errors.subDepartment}</FieldError>
        </div>
        <div className={styles.group}>
          <label>عنوان تیکت را وارد کنید:</label>
          <input
            placeholder="عنوان.."
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
          <FieldError>{errors.title}</FieldError>
        </div>
        <div className={styles.group}>
          <label>سطح اولویت تیکت را انتخاب کنید:</label>
          <PanelSelect
            aria-label="سطح اولویت"
            value={priority}
            onChange={(next) => setPriority(Number(next))}
            options={[
              { value: -1, label: "لطفا یک مورد را انتخاب نمایید" },
              { value: 1, label: "کم" },
              { value: 2, label: "متوسط" },
              { value: 3, label: "بالا" },
            ]}
          />
          <FieldError>{errors.priority}</FieldError>
        </div>
      </div>
      <div className={styles.group}>
        <label>محتوای تیکت را وارد نمایید:</label>
        <textarea
          value={body}
          onChange={(event) => setBody(event.target.value)}
          rows={10}
        ></textarea>
        <FieldError>{errors.body}</FieldError>
      </div>
      <div className={styles.uploader}>
        <span>حداکثر اندازه: 6 مگابایت</span>
        <span>فرمت‌های مجاز: jpg, png.jpeg, rar, zip</span>
        <input type="file" />
      </div>

      <button className={styles.btn} onClick={sendTicket} disabled={loading} aria-busy={loading}>
        {loading ? <ButtonDots /> : (
          <>
            <IoIosSend />
            {" ارسال تیکت"}
          </>
        )}
      </button>
    </main>
  );
}

export default SendTicket;