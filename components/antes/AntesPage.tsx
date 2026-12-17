/* eslint-disable @next/next/no-img-element -- el "antes" usa <img> sin optimizar a propósito */
import { location, mapEmbedUrl, openingHours, products, SHADECK_URL } from "@/lib/utils/fictional-content";
import PedirButton from "@/components/ui/PedirButton";
import AntesCarousel from "./AntesCarousel";
import styles from "./antes.module.css";

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/**
 * El "antes": el mismo café con el sitio típico de una PyME a mediados de los
 * 2010. Realista, no parodia. Los botones siguen abriendo el modal del concepto.
 */
export default function AntesPage() {
  return (
    <div className={styles.page}>
      <div className={styles.topbar}>
        <span className={styles.topbarLeft}>Bienvenido a nuestra pagina web!!</span>
        <span className={styles.topbarRight}>Tel: {location.phone} | {location.email}</span>
      </div>

      <div className={styles.container}>
        <div className={styles.header}>
          <img src="/antes/logo-pixel.svg" alt="Grano Norte" className={styles.logo} />
          <div className={styles.headerPhone}>
            Pedidos y domicilios:
            <strong>{location.phone}</strong>
          </div>
        </div>

        <div className={styles.nav}>
          <a href="#inicio" className={styles.navActive}>Inicio</a>
          <a href="#nosotros">Nosotros</a>
          <a href="#productos">Productos</a>
          <a href="#horarios">Horarios</a>
          <a href="#contacto">Contactenos</a>
        </div>

        <div id="inicio">
          <AntesCarousel />
        </div>

        <div className={styles.content}>
          <div className={styles.main}>
            <h2 id="nosotros">Bienvenidos</h2>
            <p>
              Grano Norte es una empresa dedicada a la tostion y comercializacion de cafe especial en la ciudad de
              Villavicencio. Contamos con los mejores granos del piedemonte llanero, seleccionados cuidadosamente
              para ofrecerle a nuestros clientes un producto de excelente calidad.
            </p>
            <p>
              Nuestra mision es llevar el mejor cafe a su mesa. Trabajamos directamente con fincas de la region y
              tostamos en lotes pequeños. Lo invitamos a conocer nuestros productos y a visitarnos.{" "}
              <a href="#contacto">Leer mas...</a>
            </p>

            <h2 id="productos">Nuestros Productos</h2>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Foto</th>
                  <th>Producto</th>
                  <th>Descripcion</th>
                  <th>Precio</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <img src="/antes/bean-thumb.svg" alt="" className={styles.thumb} />
                    </td>
                    <td>
                      <b>{product.name}</b>
                      {product.limited && <span className={styles.nuevo}>NUEVO!</span>}
                    </td>
                    <td>Cafe con notas de {product.notes.join(", ")}.</td>
                    <td className={styles.price}>
                      <span className={styles.dollar}>$</span>
                      {product.price.replace("$", "")}
                      <br />
                      <small>x 250gr</small>
                    </td>
                    <td>
                      <PedirButton className={styles.btn} label={`Pedir ${product.name}`} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p>
              <i>* Precios sujetos a cambios sin previo aviso. Hacemos domicilios en Villavicencio.</i>
            </p>

            <h2 id="horarios">Horarios de Atencion</h2>
            <table className={styles.table}>
              <tbody>
                {openingHours.map((row) => (
                  <tr key={row.days}>
                    <td>
                      <b>{capitalize(row.days)}</b>
                    </td>
                    <td>{row.hours}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className={styles.sidebar}>
            <div className={styles.box}>
              <h3>Síguenos en:</h3>
              <div className={styles.social}>
                <a href="#" className={styles.fb} title="Facebook">f</a>
                <a href="#" className={styles.tw} title="Twitter">t</a>
                <a href="#" className={styles.gp} title="Google+">g+</a>
                <a href="#" className={styles.yt} title="YouTube">You<br />Tube</a>
              </div>
            </div>

            <div className={styles.box} id="contacto">
              <h3>Contactenos</h3>
              <p>
                <b>Direccion:</b> {location.address}
                <br />
                <b>Telefono:</b> {location.phone}
                <br />
                <b>Email:</b> {location.email}
              </p>
              <PedirButton className={`${styles.btn} ${styles.btnLarge}`}>Hacer un pedido</PedirButton>
            </div>

            <div className={styles.box}>
              <h3>Ubicacion</h3>
              <iframe src={mapEmbedUrl} className={styles.map} title="Mapa" frameBorder={0} />
            </div>
          </div>
          <div className={styles.clear} />
        </div>

        <div className={styles.footer}>
          © Grano Norte 2014 - Todos los derechos reservados | Villavicencio - Meta - Colombia
          <br />
          <a href="#inicio">Inicio</a> | <a href="#productos">Productos</a> | <a href="#contacto">Contactenos</a>
        </div>
      </div>

      <p className={styles.disclaimer}>
        Concepto ficticio. Diseño y desarrollo por{" "}
        <a href={SHADECK_URL} target="_blank" rel="noopener">
          Shadeck
        </a>
        .
      </p>

      <PedirButton className={styles.whatsapp} label="Escríbenos por WhatsApp">
        <span className={styles.whatsappIcon} aria-hidden="true">
          <svg viewBox="0 0 32 32" width="38" height="38">
            <path
              fill="#25D366"
              d="M16 3C9 3 3.3 8.6 3.3 15.6c0 2.4.7 4.7 1.9 6.7L3 29l6.9-2.2c1.9 1 4 1.6 6.1 1.6 7 0 12.7-5.7 12.7-12.7S23 3 16 3zm0 23.2c-2 0-3.9-.6-5.5-1.6l-.4-.2-4.1 1.3 1.3-4-.3-.4c-1.1-1.7-1.7-3.7-1.7-5.7C5.3 9.8 10.1 5 16 5s10.7 4.8 10.7 10.6S21.9 26.2 16 26.2zm5.9-7.9c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-.3-.2-1.4-.5-2.6-1.6-1-.9-1.6-1.9-1.8-2.2-.2-.3 0-.5.1-.7l.5-.6c.2-.2.2-.3.3-.6.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.1-1.2 2.8s1.2 3.2 1.4 3.5c.2.2 2.4 3.6 5.7 5 .8.3 1.4.5 1.9.7.8.3 1.5.2 2.1.1.6-.1 1.9-.8 2.2-1.5.3-.7.3-1.4.2-1.5-.1-.2-.3-.3-.6-.4z"
            />
          </svg>
        </span>
        ¡¡Escríbenos al WhatsApp!!
      </PedirButton>
    </div>
  );
}
