import styles from "./fieldError.module.css";

const FieldError = ({ children }) => {
  if (!children) return null;
  return (
    <p className={styles.msg} role="alert">
      {children}
    </p>
  );
};

export default FieldError;
