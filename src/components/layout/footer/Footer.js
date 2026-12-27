import styles from "./footer.module.css";
import { MdOutlineCopyright } from "react-icons/md";
import { FiMapPin, FiPhone, FiMail } from "react-icons/fi";
import Article from "./Article";
import Link from "next/link";
import { listArticles } from "@/lib/server/articleStore";
import { faNum, toFaDigits } from "@/lib/format/faNumber";

const Footer = async () => {
  const latest = (await listArticles({ limit: 6 })).slice(0, 2);
  return (
    <footer className={styles.footer}>
      <main className="container">
        <div className={styles.grid}>
          <section className={styles.descriptions}>
            <img src="/images/logo_light.png" alt="" loading="lazy" decoding="async" />
            <p className={styles.descriptions_title}>
              شرکت فنجان داغ خوارزمی، فروشگاه اینترنتی گت کافی
            </p>

            <div className={styles.description}>
              <FiMapPin className={styles.descriptionIcon} />
              <p>
                تهران. شریف آباد . شهرک صنعتی خوارزمی فاز 2 . بلوار بهارستان.
                خیابان ماگنولیا بلوک آ117
              </p>
            </div>
            <div className={styles.description}>
              <FiPhone className={styles.descriptionIcon} />
              <a className={styles.contact_link} href="tel:+982188305827">
                پیگیری سفارشات : {toFaDigits("021-88305827")}
              </a>
            </div>
            <div className={styles.description}>
              <FiMail className={styles.descriptionIcon} />
              <a className={styles.contact_link} href="mailto:support@get-coffee.com">
                support@get-coffee.com
              </a>
            </div>
          </section>

          <section className={styles.posts}>
            <h4>جدیدترین نوشته ها</h4>
            {latest.map((item, index) => (
              <div key={item.slug}>
                {index > 0 && <hr />}
                <Article
                  href={`/blog/${item.slug}`}
                  date={`${faNum(item.day)} ${item.month} ${faNum(item.year)}`}
                  comments={`${faNum(
                    Array.isArray(item.comments)
                      ? item.comments.length
                      : Number(item.comments) || 0
                  )} دیدگاه`}
                  img={item.img}
                  title={item.title}
                />
              </div>
            ))}
          </section>

          <ul className={styles.links}>
            <div>
              <h4>راه های ارتباطی</h4>
              <li><Link href={"/contact-us"}>تماس با ما</Link></li>
              <li><Link href={"/about-us"}>درباره ما</Link></li>
              <li><Link href={"/rules"}>قوانین</Link></li>
            </div>
            <div>
              <h4>دسترسی سریع</h4>
              <li><Link href={"/category"}>فروشگاه</Link></li>
              <li><Link href={"/blog"}>مقالات</Link></li>
              <li><Link href={"/cart"}>سبد خرید</Link></li>
              <li><Link href={"/compare"}>مقایسه محصولات</Link></li>
              <li><Link href={"/wishlist"}>علاقه مندی ها</Link></li>
            </div>
          </ul>

          <div className={styles.licenses}>
            <img src="/images/license4.htm" width={76} height={76} alt="" loading="lazy" decoding="async" />
            <img src="/images/license1.png" width={85} height={85} alt="" loading="lazy" decoding="async" />
            <img src="/images/license3.png" alt="" loading="lazy" decoding="async" />
            <img src="/images/license2.svg" width={62} height={95} alt="" loading="lazy" decoding="async" />
          </div>
        </div>
      </main>

      <div className={styles.bottom}>
        <div className="container">
          <p className={styles.copyRight}>
            2023 <MdOutlineCopyright /> تمام حقوق متعلق است به <strong>گت کافی</strong> |
            طراحی و اجرا <strong>نیلامارکتینگ</strong>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;