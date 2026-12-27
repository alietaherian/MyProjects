import styles from "./map.module.css";

const mapSrc = (lat, lng) => {
  const bbox = `${lng - 0.012},${lat - 0.008},${lng + 0.012},${lat + 0.008}`;
  return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat},${lng}`;
};

export default function Map({ lat, lng, title = "گت کافی", children }) {
  return (
    <div className={styles.wrap}>
      <iframe
        className={styles.map}
        title={title}
        src={mapSrc(lat, lng)}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
      <div className={styles.details}>{children}</div>
    </div>
  );
}
