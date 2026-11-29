import React from 'react';

interface LexisWavingProps {
  className?: string;
}

/**
 * Lexis saludando, articulada y en bucle: saluda con el brazo, inclina la
 * cabeza, parpadea, flota y le brilla la antena. Vectores exportados de Figma
 * (pose 01 · Saludando); las articulaciones usan coordenadas del viewBox.
 * Las animaciones viven en globals.css (.lexis-waving) y se apagan con
 * prefers-reduced-motion.
 */
export const LexisWaving: React.FC<LexisWavingProps> = ({ className = 'w-52 h-auto' }) => (
  <svg
    viewBox="0 0 600 620"
    fill="none"
    role="img"
    aria-label="Lexis saludando"
    className={`lexis-waving select-none ${className}`}
  >
    <g className="lx-body">
      <g className="lx-head">
            <path d="M296 50V90" strokeWidth="8" strokeLinecap="round" stroke="white" />
            <circle className="lx-antenna" cx="296.484" cy="41.5" r="10" fill="#00FFEF" />
            <path d="M167 194.5C167 193.119 165.881 192 164.5 192C163.119 192 162 193.119 162 194.5V198.5C162 199.881 163.119 201 164.5 201C165.881 201 167 199.881 167 198.5V194.5Z" fill="black" />
            <path d="M167 209.5C167 208.119 165.881 207 164.5 207C163.119 207 162 208.119 162 209.5V219.5C162 220.881 163.119 222 164.5 222C165.881 222 167 220.881 167 219.5V209.5Z" fill="black" />
            <path d="M438 194.5C438 193.119 436.881 192 435.5 192C434.119 192 433 193.119 433 194.5V198.5C433 199.881 434.119 201 435.5 201C436.881 201 438 199.881 438 198.5V194.5Z" fill="black" />
            <path d="M438 209.5C438 208.119 436.881 207 435.5 207C434.119 207 433 208.119 433 209.5V219.5C433 220.881 434.119 222 435.5 222C436.881 222 438 220.881 438 219.5V209.5Z" fill="black" />
            <path d="M220 88H380C437 88 456 118 456 170V245C456 293 432 320 385 320H215C168 320 144 293 144 245V170C144 118 163 88 220 88Z" fill="white" strokeWidth="5" strokeLinejoin="round" stroke="black" />
            <path d="M237 130H363C398 130 416 139 416 172V237C416 269 399 279 364 279H236C201 279 184 269 184 237V172C184 139 202 130 237 130Z" fill="black" />
            <path d="M204 161V153H213" strokeWidth="4" strokeLinecap="square" stroke="#00FFEF" />
            <path d="M387 153H396V161" strokeWidth="4" strokeLinecap="square" stroke="#00FFEF" />
            <path d="M204 249V257H213" strokeWidth="4" strokeLinecap="square" stroke="#00FFEF" />
            <path d="M387 257H396V249" strokeWidth="4" strokeLinecap="square" stroke="#00FFEF" />
            <rect x="292" y="49" width="8" height="42" rx="4" fill="white" />
            <g className="lx-eyes">
              <path d="M256 232C270.912 232 283 218.121 283 201C283 183.879 270.912 170 256 170C241.088 170 229 183.879 229 201C229 218.121 241.088 232 256 232Z" fill="#00FFEF" />
              <path d="M344 232C358.912 232 371 218.121 371 201C371 183.879 358.912 170 344 170C329.088 170 317 183.879 317 201C317 218.121 329.088 232 344 232Z" fill="#00FFEF" />
            </g>
            <path d="M282 245C294 255 306 255 318 245" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" stroke="#00FFEF" />
          </g>
          <g>
            <path d="M146 407C133 436 118 478 104 511C97 528 85 526 82 507C75 470 83 440 91 416L146 407Z" fill="white" strokeWidth="5" strokeLinejoin="round" stroke="black" />
            <path d="M87 416C104 381 127 351 151 345C173 340 183 351 176 369C171 385 158 405 151 409L87 416Z" fill="white" strokeWidth="5" strokeLinejoin="round" stroke="black" />
            <path d="M126 380L137 372" strokeWidth="5" strokeLinecap="round" stroke="black" />
            <path d="M87 451L118 462" strokeWidth="11" strokeLinecap="round" stroke="black" />
            <path d="M87 451L118 462" strokeWidth="4.5" strokeLinecap="round" stroke="#00FFEF" />
          </g>
          <g className="lx-shoulder">
            <g className="lx-forearm">
              <path d="M462 389C483 385 507 359 520 326C530 302 540 261 526 252C513 246 505 271 495 290C483 311 460 327 444 345L462 389Z" fill="white" strokeWidth="5" strokeLinejoin="round" stroke="black" />
              <path d="M498 315L521 324" strokeWidth="11" strokeLinecap="round" stroke="black" />
              <path d="M498 315L521 324" strokeWidth="4.5" strokeLinecap="round" stroke="#00FFEF" />
            </g>
            <path d="M424 349C439 335 459 337 478 350L489 371C483 385 469 399 450 401C434 389 424 370 424 349Z" fill="white" strokeWidth="5" strokeLinejoin="round" stroke="black" />
            <path d="M443 360L454 371" strokeWidth="5" strokeLinecap="round" stroke="black" />
          </g>
          <path d="M178.484 333C178.484 430.374 191.484 515.229 237.484 558.352C255.484 576.436 278.484 582 300.484 582C322.484 582 345.484 576.436 363.484 558.352C409.484 515.229 422.484 430.374 422.484 333H178.484Z" fill="white" strokeWidth="5" strokeLinejoin="round" stroke="black" />
          <path d="M240.484 543H365.484C349.611 562.615 326.793 573 302.984 573C279.174 573 256.357 562.615 240.484 543Z" fill="black" strokeWidth="5" strokeLinejoin="round" stroke="white" />
          <path d="M300 414C317.121 414 331 400.121 331 383C331 365.879 317.121 352 300 352C282.879 352 269 365.879 269 383C269 400.121 282.879 414 300 414Z" fill="black" />
          <path d="M300 406C312.703 406 323 395.703 323 383C323 370.297 312.703 360 300 360C287.297 360 277 370.297 277 383C277 395.703 287.297 406 300 406Z" fill="#00FFEF" />
          <path d="M288 377L282 383L288 389M312 377L318 383L312 389M303 373L297 393" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" stroke="black" />
          <path d="M208 437H259L274 450H326L341 437H392" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" stroke="black" />
          <path d="M300 419V436" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" stroke="black" />
          <path d="M284 495V508M300 495V516M316 495V508" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" stroke="black" />
          <path d="M218 443C221.314 443 224 440.314 224 437C224 433.686 221.314 431 218 431C214.686 431 212 433.686 212 437C212 440.314 214.686 443 218 443Z" fill="black" />
          <path d="M218 439.5C219.381 439.5 220.5 438.381 220.5 437C220.5 435.619 219.381 434.5 218 434.5C216.619 434.5 215.5 435.619 215.5 437C215.5 438.381 216.619 439.5 218 439.5Z" fill="#00FFEF" />
          <path d="M382 443C385.314 443 388 440.314 388 437C388 433.686 385.314 431 382 431C378.686 431 376 433.686 376 437C376 440.314 378.686 443 382 443Z" fill="black" />
          <path d="M382 439.5C383.381 439.5 384.5 438.381 384.5 437C384.5 435.619 383.381 434.5 382 434.5C380.619 434.5 379.5 435.619 379.5 437C379.5 438.381 380.619 439.5 382 439.5Z" fill="#00FFEF" />
          <path d="M289 557H315Z" fill="black" />
          <path d="M289 557H315" strokeWidth="4" strokeLinecap="round" stroke="#00FFEF" />
    </g>
  </svg>
);
