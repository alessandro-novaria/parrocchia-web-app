import "../style/Footer.css"

interface Props{
    onApriAdmin: () => void
}

function Footer({ onApriAdmin }: Props) {
    return (
        <footer className="footer">
            <div className="footer-contenuto">

            <div className="footer-colonna">
                <h3 className="footer-titolo">Chiesa Parrocchiale<br />dei Santi Giacomo e Filippo</h3>
                <p className="footer-riga">📍 Via Cardinal Gastaldi, 18018 Taggia IM</p>
                <p className="footer-riga">📞 0184 475176</p>
                <p className="footer-riga">🗓 Inaugurata nel 1675</p>
                <p className="footer-riga">📐 Stile architettonico romanico</p>
                <p className="footer-riga">🏛 Provincia di Imperia</p>
            </div>

            <div className="footer-colonna">
                <h3 className="footer-titolo">Orari di apertura</h3>
                <table className="footer-orari-tabella">
                <tbody>
                    {[
                    ['Lunedì',    '06:30 – 18:30'],
                    ['Martedì',   '06:30 – 18:30'],
                    ['Mercoledì', '06:30 – 18:30'],
                    ['Giovedì',   '06:30 – 18:30'],
                    ['Venerdì',   '06:30 – 18:30'],
                    ['Sabato',    '06:30 – 18:30'],
                    ['Domenica',  '08:30 – 18:30'],
                    ].map(([giorno, ore]) => (
                    <tr key={giorno}>
                        <td className="footer-giorno">{giorno}</td>
                        <td className="footer-ore">{ore}</td>
                    </tr>
                    ))}
                </tbody>
                </table>
            </div>

            </div>
            <p className="footer-copyright">© {new Date().getFullYear()} Santuario della Madonna Miracolosa – Taggia</p>
            <button className="footer-admin-link" onClick={onApriAdmin}>Accesso amministratori</button>
        </footer>
    )
}
export default Footer