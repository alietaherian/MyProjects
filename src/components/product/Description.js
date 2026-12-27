import styles from "./tabs.module.css";

const Description = ({ product }) => {
  if (!product) return null;

  return (
    <div className={styles.desc_wrap}>
      <h3 className={styles.desc_title}>{product.name}</h3>
      {product.shortDescription && (
        <p className={styles.desc_lead}>{product.shortDescription}</p>
      )}
      {product.longDescription && (
        <p className={styles.desc_body}>{product.longDescription}</p>
      )}
    </div>
  );
};

export default Description;
