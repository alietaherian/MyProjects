import Breadcrumb from "@/components/ui/breadcrumb/Breadcrumb";
import Footer from "@/components/layout/footer/Footer";
import Navbar from "@/components/layout/navbar/Navbar";
import Form from "@/components/contact/Form";
import Information from "@/components/contact/Information";
import ContactMaps from "@/components/contact/ContactMaps";
import styles from "@/styles/contact-us.module.css";

export const metadata = {
  title: "تماس با ما | گت کافی",
  description: "آدرس فروشگاه و کارخانه گت کافی، فرم تماس و پشتیبانی",
};

export const revalidate = 120;

const ContactPage = async () => {
  return (
    <>
      <Navbar variant="shop" />
      <Breadcrumb route="تماس با ما" />

      <div className={styles.container}>
        <header className={styles.head}>
          <p>پشتیبانی گت کافی</p>
          <h1>از فروشگاه حضوری تا فرم تماس</h1>
          <span>
            برای پیگیری سفارش، انتخاب دانه یا بازدید حضوری، از نقشه و اطلاعات زیر
            استفاده کنید.
          </span>
        </header>
        <ContactMaps />
      </div>

      <div className={styles.container}>
        <div className={styles.contents}>
          <Form />
          <Information />
        </div>
      </div>

      <Footer />
    </>
  );
};

export default ContactPage;
