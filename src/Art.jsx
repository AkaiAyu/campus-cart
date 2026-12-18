import React from "react";
export default function Art() {
  return (
    <svg
      className="art"
      viewBox="0 0 560 290"
      fill="none"
      stroke="#14224b"
      strokeWidth="3.2"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <defs>
        <g id="wheel">
          <circle r="62" fill="#152348" />
          <circle r="55" fill="#f8fbff" />
          <circle r="50" strokeWidth="1.5" />
          {Array.from({ length: 10 }, (_, i) => (
            <path
              key={i}
              transform={"rotate(" + i * 18 + ")"}
              d="M-49 0H49"
              strokeWidth=".8"
              opacity=".45"
            />
          ))}
          <circle r="7" fill="#ffbb36" />
        </g>
        <path
          id="shine"
          d="M0 -14Q1 -2 11 0Q1 2 0 14Q-1 2 -11 0Q-1 -2 0 -14"
          fill="#ffbc38"
        />
      </defs>
      <path
        d="M15 135Q150 102 76 58C38 35 33 133 182 60"
        strokeDasharray="5 8"
        strokeWidth="2"
      />
      <path d="M159 48L224 25L199 73L187 54L224 25L177 50Z" fill="white" />
      <path d="M177 50L177 69L187 54L224 25Z" fill="#7799ff" />
      <path d="M177 69L192 63L187 54Z" fill="#223977" />
      <circle cx="395" cy="140" r="117" fill="#ffcf57" stroke="none" />
      <path
        d="M136 253H523M73 253H120M486 263H520M182 264H234"
        strokeWidth="2"
      />
      <use href="#wheel" x="240" y="190" />
      <use href="#wheel" x="440" y="190" />
      <path
        d="M284 85L321 190L240 190L295 117L408 95L321 190M398 70L440 190"
        strokeWidth="13"
      />
      <path
        d="M284 85L321 190L240 190L295 117L408 95L321 190M398 70L440 190"
        stroke="#4164f4"
        strokeWidth="7"
      />
      <path
        d="M278 88Q256 81 264 76L310 78Q319 79 315 85L294 88Z"
        fill="#182756"
      />
      <path
        d="M398 70L394 54H420Q441 54 437 69Q435 79 423 79"
        strokeWidth="7"
      />
      <path
        d="M322 175L240 182Q224 189 240 198L322 205Q343 189 322 175Z"
        fill="#ff7549"
      />
      <circle cx="321" cy="190" r="12" fill="white" />
      <path d="M321 190L337 207M330 207H347" strokeWidth="5" />
      <path d="M426 91H487L476 128H437Z" fill="#fff4d9" />
      <path
        d="M432 102H483M436 114H480M443 93L450 126M459 93V126M475 93L469 126"
        strokeWidth="2"
      />
      <g transform="translate(40 214)">
        {["#365bf5", "#ff734c", "#fff"].map((c, i) => (
          <g
            key={c}
            transform={
              "translate(" + (i === 1 ? -10 : i * 8) + " " + -i * 37 + ")"
            }
          >
            <path d="M151 0H16Q-9 17 16 36H151Z" fill={c} />
            <path d="M151 6H67Q53 17 67 30H151Q143 18 151 6Z" fill="#fff9e8" />
            <path d="M78 16H139M95 22H118" strokeWidth="1.4" />
            <path d="M21 1V35M29 1V35" strokeWidth="2" />
          </g>
        ))}
        <path d="M113 -56H129V-28L121 -35L113 -28Z" fill="#ff7047" />
      </g>
      <use href="#shine" x="110" y="100" />
      <use href="#shine" x="520" y="146" />
      <use href="#shine" x="342" y="46" />
      <path
        d="M491 61L502 45M499 72L518 65M479 54L481 40M29 186L16 181M41 174L31 161"
        strokeWidth="4"
      />
    </svg>
  );
}
