import { useId } from "react";
import styles from "./BrandCompass.module.css";

export default function BrandCompass() {
  const id = useId();
  const face = `${id}-face`;
  const rim = `${id}-rim`;

  return (
    <div className={styles.compass}>
      <svg viewBox="0 0 200 200" aria-hidden="true">
        <defs>
          <radialGradient id={face} cx="50%" cy="45%" r="60%">
            <stop offset="0" stopColor="#FFF6E2" /><stop offset="1" stopColor="#F1D9A6" />
          </radialGradient>
          <linearGradient id={rim} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#E9CB86" /><stop offset=".5" stopColor="#B98D3E" /><stop offset="1" stopColor="#8C6527" />
          </linearGradient>
        </defs>
        <circle cx="100" cy="100" r="96" fill={`url(#${rim})`} />
        <circle cx="100" cy="100" r="84" fill={`url(#${face})`} />
        <circle cx="100" cy="100" r="72" fill="none" stroke="#8C6527" strokeOpacity=".35" />
        <g fill="none" stroke="#6E4E1C" strokeOpacity=".7" transform="rotate(-90 100 100)">
          <circle cx="100" cy="100" r="81.5" strokeWidth="5" strokeDasharray="0.8 6.312" strokeDashoffset="0.4" />
          <circle cx="100" cy="100" r="79" strokeWidth="10" strokeDasharray="1.6 39.764" strokeDashoffset="0.8" />
        </g>
        <g fontFamily="Montserrat, Arial, sans-serif" fontWeight="800" fontSize="14" fill="#3B2A10" textAnchor="middle">
          <text x="100" y="40">N</text><text x="166" y="105">E</text><text x="100" y="172">S</text><text x="34" y="105">W</text>
        </g>
        <path d="M100 52 L108 100 L100 148 L92 100 Z" fill="#6E4E1C" fillOpacity=".18" />
        <path d="M52 100 L100 92 L148 100 L100 108 Z" fill="#6E4E1C" fillOpacity=".18" />
        <g className={styles.needle}>
          <path d="M100 38 L107 100 L93 100 Z" fill="#0E1116" />
          <path d="M100 162 L107 100 L93 100 Z" fill="#2FA9D3" />
        </g>
        <circle cx="100" cy="100" r="6" fill="#B98D3E" stroke="#6E4E1C" />
      </svg>
    </div>
  );
}
