// app/not-found.js
import styles from "@/styles/404.module.css";
import Navbar from "@/components/layout/navbar/Navbar";
import Footer from "@/components/layout/footer/Footer";

const Page = () => {
  return (
    <>
      <Navbar />
      <div className={styles.wrapper}>
        <div className={styles.container}>
          <div className={styles.contents}>
            <p className={styles.left_number}>4</p>
            <div className={styles.mug}></div>
            <p className={styles.right_number}>4</p>
          </div>
          <div className={styles.texts}>
            <p>صفحه مورد نظر یافت نشد.</p>
            <a href="/">برگشت به صفحه اصلی</a>
          </div>
        </div>
      </div>
      <Footer />                                                          
    </>
  );
};

export default Page;