import styles from "./answer.module.css";

const Answer = ({ type, body, createdAt, user }) => {
  const isUser = type === "user";

  return (
    <section className={isUser ? styles.userTicket : styles.adminticket}>
      <div className={styles.head}>
        <div className={styles.who}>
          <img
            src={isUser ? "/images/Profile-2.png" : "/images/admin.png"}
            alt=""
          />
          <div className={styles.meta}>
            <p>{user?.name || "نامشخص"}</p>
            <span>{isUser ? "کاربر" : "پشتیبانی"}</span>
          </div>
        </div>
        <p className={styles.date}>
          {new Date(createdAt).toLocaleDateString("fa-IR")}
        </p>
      </div>
      <div className={styles.ticket_text}>
        <p>{body}</p>
      </div>
    </section>
  );
};

export default Answer;
