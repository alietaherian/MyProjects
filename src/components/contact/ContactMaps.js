import Link from "next/link";
import Map from "./Map";
import styles from "@/styles/contact-us.module.css";
import { toFaDigits } from "@/lib/format/faNumber";

const ContactMaps = () => {
  return (
    <main className={styles.maps}>
      <section>
        <Map
          lat={35.72021225108499}
          lng={51.42222691580869}
          title="فروشگاه گت کافی"
        >
          <span>فروشگاه حضوری</span>
          <h3>شعبه کریمخان</h3>
          <p>
            تهران، خیابان کریمخان زند، قائم‌مقام فراهانی، ابتدای خیابان فجر
            (جم)، پلاک ۱۰
          </p>
          <p>{toFaDigits("021-88305827")}</p>
          <Link href="/about-us">درباره فروشگاه</Link>
        </Map>
      </section>
      <section>
        <Map
          lat={35.4784}
          lng={51.6672}
          title="کارخانه گت کافی"
        >
          <span>تولید و انبار</span>
          <h3>شهرک صنعتی خوارزمی</h3>
          <p>
            پاکدشت، شهرک صنعتی خوارزمی، فاز ۲، بلوار بهارستان، خیابان ماگنولیا،
            بلوک آ۱۱۷
          </p>
          <p>{toFaDigits("021-36479228")}</p>
          <Link href="/category">خرید از فروشگاه</Link>
        </Map>
      </section>
    </main>
  );
};

export default ContactMaps;
