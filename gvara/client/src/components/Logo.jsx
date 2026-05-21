// GVARA logo — буква G в форме щита с защитой
export default function GvaraLogo({ size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="gvaraGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%"   stopColor="#00E676"/>
          <stop offset="100%" stopColor="#00C2FF"/>
        </linearGradient>
      </defs>
      {/* Shield outline */}
      <path d="M24 3 L41 9 V23 C41 33 33.5 41.5 24 45 C14.5 41.5 7 33 7 23 V9 Z"
            fill="url(#gvaraGrad)" fillOpacity="0.12"
            stroke="url(#gvaraGrad)" strokeWidth="2"/>
      {/* Letter G */}
      <path d="M31 19 C31 16 28.2 14 24 14 C19.5 14 16.5 16.5 16.5 21 V27 C16.5 31.5 19.5 34 24 34 C28.2 34 31 32 31 28.5 V24 H24.5"
            stroke="url(#gvaraGrad)" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    </svg>
  );
}
