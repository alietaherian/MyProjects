"use client";
import { useEffect, useRef, useState } from "react";
import { MdOutlineSms } from "react-icons/md";
import { IoShareSocialOutline } from "react-icons/io5";
import Link from "next/link";
import { faNum } from "@/lib/format/faNumber";
import {
  FaInstagram,
  FaLinkedinIn,
  FaPinterest,
  FaTelegram,
  FaTwitter,
} from "react-icons/fa";
import styles from "./article.module.css";

const commentCount = (comments) =>
  Array.isArray(comments) ? comments.length : Number(comments) || 0;

const shareLinks = (url, title) => {
  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);
  return [
    {
      id: "telegram",
      href: `https://t.me/share/url?url=${encodedUrl}&text=${encodedTitle}`,
      Icon: FaTelegram,
      label: "تلگرام",
    },
    {
      id: "linkedin",
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
      Icon: FaLinkedinIn,
      label: "لینکدین",
    },
    {
      id: "pinterest",
      href: `https://pinterest.com/pin/create/button/?url=${encodedUrl}&description=${encodedTitle}`,
      Icon: FaPinterest,
      label: "پینترست",
    },
    {
      id: "twitter",
      href: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`,
      Icon: FaTwitter,
      label: "توییتر",
    },
    {
      id: "instagram",
      href: "https://www.instagram.com/",
      Icon: FaInstagram,
      label: "اینستاگرام",
    },
  ];
};

const Card = ({
  href = "/blog",
  img,
  tag = "قهوه",
  title = "مصرف قهوه با شیر برای کاهش التهاب",
  day = "24",
  month = "بهمن",
  author = "گت کافی",
  comments = [],
}) => {
  const [pageUrl, setPageUrl] = useState(href);
  const [shareOpen, setShareOpen] = useState(false);
  const hideShareTimer = useRef(null);
  const count = commentCount(comments);

  useEffect(() => {
    setPageUrl(`${window.location.origin}${href}`);
  }, [href]);

  useEffect(() => () => clearTimeout(hideShareTimer.current), []);

  const keepShareOpen = () => {
    clearTimeout(hideShareTimer.current);
    setShareOpen(true);
  };

  const scheduleShareClose = () => {
    clearTimeout(hideShareTimer.current);
    hideShareTimer.current = setTimeout(() => setShareOpen(false), 480);
  };

  return (
    <article className={styles.card}>
      <Link className={styles.img_container} href={href}>
        <img
          src={
            img ||
            "https://set-coffee.com/wp-content/uploads/elementor/thumbs/-%D9%82%D9%87%D9%88%D9%87-%D8%A8%D8%A7-%D8%B4%DB%8C%D8%B1-qi8xuncj4ordgstrl43mbg5jfj1ezzamf6v9rnitn0.jpg"
          }
          alt={title}
          loading="lazy"
          decoding="async"
        />
      </Link>
      <div className={styles.date}>
        <span>{faNum(day)}</span>
        <span>{month}</span>
      </div>
      <div className={styles.details}>
        <span className={styles.tag}>{tag}</span>
        <Link href={href} className={styles.title}>
          {title}
        </Link>
        <div className={styles.meta}>
          <img src="/images/Profile.png" alt="" />
          <p>{author}</p>
          <Link
            href={`${href}#comments`}
            className={styles.comments}
            aria-label={`${faNum(count)} دیدگاه`}
          >
            <MdOutlineSms />
            <span>{faNum(count)}</span>
          </Link>
          <div
            className={`${styles.share} ${shareOpen ? styles.share_open : ""}`}
            onMouseEnter={keepShareOpen}
            onMouseLeave={scheduleShareClose}
          >
            <button
              type="button"
              className={styles.share_btn}
              aria-label="اشتراک‌گذاری"
              aria-expanded={shareOpen}
              onClick={() => {
                clearTimeout(hideShareTimer.current);
                setShareOpen((open) => !open);
              }}
            >
              <IoShareSocialOutline />
            </button>
            <div className={styles.tooltip}>
              {shareLinks(pageUrl, title).map(({ id, href: shareHref, Icon, label }) => (
                <a
                  key={id}
                  href={shareHref}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  onClick={() => setShareOpen(false)}
                >
                  <Icon />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
};

export default Card;
