import Ticket from "./Ticket";
import styles from "./tickets.module.css";
import Link from "next/link";
import { FaArrowLeft } from "react-icons/fa";

const Tickets = ({tickets}) => {
  return (
    <div className={styles.content}>
      <div className={styles.content_details}>
        <p>تیکت های اخیر</p>
        <Link href="/p-user/tickets">
          همه تیکت ها <FaArrowLeft />
        </Link>
      </div>

      {tickets.map((ticket) => (
        <Ticket key={ticket._id} {...ticket} />
      ))}

      {/* <p className={styles.empty}>تیکتی ثبت نشده</p> */}

      {tickets.length === 0 && (
        <div className={styles.empty}>
          <p>تیکتی ثبت نشده</p>
        </div>
      )}
    </div>
  );
};

export default Tickets;
