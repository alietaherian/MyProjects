import {
  FaEnvelopeOpenText,
  FaGlobe,
  FaPhone,
  FaTelegramPlane,
} from "react-icons/fa";
import styles from "./information.module.css";
import { PiCoffeeFill } from "react-icons/pi";
import { BiSolidContact } from "react-icons/bi";
import { toFaDigits } from "@/lib/format/faNumber";

const Information = () => {
  return (
    <section className={styles.Information}>
      <span>تماس با ما</span>
      <p>اطلاعات تماس</p>
      <div>
        <PiCoffeeFill />
        <p>شرکت فنجان داغ خوارزمی — فروشگاه گت کافی</p>
      </div>
      <div>
        <FaGlobe />
        <p>Get-coffee.com</p>
      </div>
      <div>
        <BiSolidContact />
        <p>
          پاکدشت، شهرک صنعتی خوارزمی، فاز ۲، بلوار بهارستان، خیابان ماگنولیا،
          بلوک آ۱۱۷
        </p>
      </div>
      <div>
        <FaPhone />
        <p>{toFaDigits("021-36479228")}</p>
      </div>
      <div>
        <FaEnvelopeOpenText />
        <p>support@get-coffee.com</p>
      </div>
      <div>
        <FaEnvelopeOpenText />
        <p>wholesale@get-coffee.com</p>
      </div>
      <div>
        <FaTelegramPlane />
        <p>
          واتساپ و تلگرام مدیریت: {toFaDigits("09366726563")} — ساعات کاری
        </p>
      </div>
    </section>
  );
};

export default Information;
