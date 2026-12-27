import styles from "./productSection.module.css";

const ProductSection = ({ id, kicker, title, children }) => (
  <section id={id} className={styles.section}>
    <header className={styles.head}>
      {kicker ? <span className={styles.kicker}>{kicker}</span> : null}
      <h2>{title}</h2>
      <div className={styles.rule} />
    </header>
    {children}
  </section>
);

export default ProductSection;
