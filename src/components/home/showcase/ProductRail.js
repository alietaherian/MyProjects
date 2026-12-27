import Link from "next/link";
import { FaChevronLeft } from "react-icons/fa6";
import { TbChartBar, TbCoffee } from "react-icons/tb";
import Product from "@/components/ui/product/Product";
import CategoryIcon from "@/components/ui/categoryicon/CategoryIcon";
import OfferTimer from "./OfferTimer";
import RailScroller from "./RailScroller";
import styles from "./showcase.module.css";

const ICONS = {
  amazing: "%",
  sales: <TbChartBar />,
  popular: <TbCoffee />,
};

const ProductRail = ({
  title,
  description,
  href = "/category",
  theme = "sales",
  products = [],
  endsAt = null,
  showTimer = false,
}) => {
  if (!products.length) return null;

  return (
    <div className={styles.wrap}>
      <section className={`${styles.banner} ${styles[`theme_${theme}`]}`}>
        <div className={styles.intro}>
          <span className={styles.intro_icon}>{ICONS[theme] || ICONS.sales}</span>
          <h2>{title}</h2>
          {theme === "amazing" && showTimer && endsAt ? (
            <OfferTimer endsAt={endsAt} />
          ) : (
            description && <p>{description}</p>
          )}
          <Link href={href} className={styles.view_all}>
            مشاهده همه <FaChevronLeft />
          </Link>
        </div>

        <RailScroller className={styles.stage} trackClassName={styles.track}>
          {products.map((product) => (
            <div key={String(product._id)} className={styles.slide}>
              <Product {...product} variant="rail" />
            </div>
          ))}
        </RailScroller>
      </section>
    </div>
  );
};

export const BrandRail = ({ title, brands = [] }) => {
  if (!brands.length) return null;

  return (
    <div className={`${styles.wrap} ${styles.brand_wrap}`}>
      <section className={styles.brand_box}>
        <header className={styles.brand_head}>
          <span className={styles.brand_spark} aria-hidden="true" />
          <h2>{title}</h2>
        </header>
        <RailScroller
          className={styles.brand_slider}
          trackClassName={styles.brand_track}
        >
          {brands.map((brand) => (
            <div key={brand._id || brand.slug} className={styles.slide}>
              <Link
                href={brand.slug ? `/category/${brand.slug}` : "/category"}
                className={styles.brand_card}
              >
                <span className={styles.brand_icon}>
                  <CategoryIcon icon={brand.icon || "default"} size="2rem" />
                </span>
                <strong>{brand.title}</strong>
              </Link>
            </div>
          ))}
        </RailScroller>
      </section>
    </div>
  );
};

export default ProductRail;
