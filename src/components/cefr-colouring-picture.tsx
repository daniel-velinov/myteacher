import type { ReactNode } from "react";
import type { ColouringSceneId } from "@/english/cefr-colouring";

type PictureProps = {
  scene: ColouringSceneId;
  title: string;
  selected: string | null;
  painted: Record<string, string>;
  locked: ReadonlySet<string>;
  onPaint: (object: string) => void;
};

export function CefrColouringPicture({ scene, title, selected, painted, locked, onPaint }: PictureProps) {
  function object(name: string, artwork: ReactNode) {
    const unavailable = locked.has(name);
    return (
      <g role="button" aria-label={unavailable ? `${name}, coloured` : name} aria-disabled={unavailable}
        aria-pressed={selected === name} tabIndex={unavailable ? -1 : 0} className="colouring-object"
        fill={painted[name] ?? "#fff"} onClick={() => !unavailable && onPaint(name)}
        onKeyDown={(event) => {
          if (!unavailable && (event.key === "Enter" || event.key === " ")) {
            event.preventDefault();
            onPaint(name);
          }
        }}>
        {artwork}
      </g>
    );
  }

  return (
    <svg className="colouring-picture" viewBox="0 0 640 440" role="group" aria-label={title}
      stroke="#342848" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
      {scene === "toy-shelf" && <>
        <rect width="640" height="440" fill="#f3edfd" stroke="none" />
        <path d="M37 321h566v83H37z" fill="#e1d3f0" stroke="none" />
        <path d="M50 166h540v16H50zM50 322h540v18H50z" fill="#d0bce9" stroke="#ad95c9" />
        <path d="m554 55 4 11 11 4-11 4-4 11-4-11-11-4 11-4zM76 49l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#d5c1f3" stroke="none" />
        {object("train", <>
          <path d="M81 117h35V90h59v23h42v-15h-9V83h30v15h-9v46h12v10H80z" />
          <path d="M130 102h31v23h-31z" fill="#f3edfd" />
          <circle cx="107" cy="155" r="13" /><circle cx="150" cy="155" r="13" /><circle cx="211" cy="155" r="13" />
        </>)}
        {object("kite", <>
          <path d="m411 121 18 20 21-4 19 18 19-4 11 13" fill="none" />
          <path d="m432 141-5-13 11 8 4 11zM471 155l-2-12 9 10 3 12z" />
          <path d="m400 30 55 48-44 53-62-45z" />
          <path d="m400 30 11 101m-62-45 106-8" fill="none" />
        </>)}
        {object("teddy bear", <>
          <circle cx="132" cy="221" r="16" /><circle cx="190" cy="221" r="16" />
          <ellipse cx="161" cy="285" rx="33" ry="37" />
          <ellipse cx="128" cy="281" rx="12" ry="22" transform="rotate(32 128 281)" />
          <ellipse cx="194" cy="281" rx="12" ry="22" transform="rotate(-32 194 281)" />
          <circle cx="138" cy="309" r="16" /><circle cx="184" cy="309" r="16" />
          <circle cx="161" cy="240" r="33" />
          <ellipse cx="161" cy="251" rx="14" ry="9" fill="#fff6e6" />
          <path d="M151 235h.1m20 0h.1m-13 13h6m-3 0v5" strokeWidth="4" />
        </>)}
        {object("drum", <>
          <path d="M261 259h112v46c0 12-25 20-56 20s-56-8-56-20z" />
          <path d="m263 276 18 30 18-21 18 25 18-25 18 21 18-30" fill="none" />
          <ellipse cx="317" cy="258" rx="56" ry="21" />
          <path d="m280 252 54-22m-35 33 55-17" fill="none" strokeWidth="5" />
        </>)}
        {object("ball", <>
          <circle cx="491" cy="273" r="50" />
          <path d="M448 249c25 15 37 40 34 73m-27-83c39-6 69 14 85 42m-76-50c14 2 20 11 24 18" fill="none" />
        </>)}
      </>}
      {scene === "rainy-day" && <>
        <rect width="640" height="440" fill="#edf2fc" stroke="none" />
        <path d="M40 43h560v292H40z" fill="#e2e8fa" stroke="#c6d0e7" />
        <path d="M49 105h542" stroke="#c2cee7" strokeWidth="8" />
        <path d="M0 344h640v96H0z" fill="#d8e1f3" stroke="none" />
        <path d="M38 376h117m72 0h74m96 0h170" stroke="#b8cae9" />
        {object("umbrella", <>
          <path d="M129 210v103c0 26 36 26 36 0m-36-176v14" fill="none" strokeWidth="6" />
          <path d="M44 210c7-37 40-62 85-62s78 25 86 62c-13-13-28-13-43 0-13-13-29-13-43 0-14-13-29-13-43 0-14-13-29-13-42 0Z" />
          <path d="M129 149c-20 10-35 31-43 61m43-61c20 10 35 31 43 61m-43-61v61" fill="none" />
        </>)}
        {object("coat", <>
          <path d="M320 99c-13-19 20-24 20-10 0 9-12 11-20 17l-39 16m39-16 39 16" fill="none" />
          <path d="m289 119-35 16-28 91 32 10 17-52 3 103h84l3-103 17 52 32-10-28-91-35-16-31 13z" />
          <path d="m289 119 9 39 22-26 22 26 9-39m-31 13v155m-31-55h18m26 0h18m-23-61h.1m0 22h.1m0 22h.1" fill="none" />
        </>)}
        {object("hat", <>
          <path d="M535 115a13 13 0 1 0-22 0" />
          <path d="M481 159c1-32 19-50 43-50 25 0 42 21 43 50v16h-86z" />
          <rect x="477" y="156" width="94" height="22" rx="8" />
          <path d="M492 160v14m16-14v14m16-14v14m16-14v14m16-14v14" fill="none" />
        </>)}
        {object("bag", <>
          <path d="M475 275v-19a24 24 0 0 1 48 0v19h-10v-19a14 14 0 0 0-28 0v19z" />
          <rect x="451" y="265" width="98" height="77" rx="14" />
          <path d="m453 276 13 27h68l13-27m-62 28v13h28v-13" fill="none" />
        </>)}
        {object("boots", <>
          <path d="M243 321h37v39l16 9c7 5 9 13 7 22h-60zM326 321h37v39l16 9c7 5 9 13 7 22h-60z" />
          <path d="M244 333h35m-35 47h56m27-47h35m-35 47h56" fill="none" />
        </>)}
      </>}
      {scene === "birthday" && <>
        <rect width="640" height="440" fill="#fff3ea" stroke="none" />
        <path d="M0 68c165 58 475 58 640 0" fill="none" stroke="#dab8aa" />
        <path d="m124 96 10 44 31-38m75 7 17 40 23-38m82 0 23 38 17-40m72-6 32 37 10-44" fill="#f0cadd" stroke="#dab8aa" />
        <path d="M80 329h480v111H80z" fill="#f0d7d2" stroke="none" />
        <rect x="57" y="308" width="526" height="35" rx="9" fill="#ecc4bd" stroke="#d7a8a0" />
        {object("balloon", <>
          <path d="M111 171c15 22-23 32-8 53s18 37 4 53" fill="none" />
          <path d="m111 160-9 13h18z" />
          <path d="M154 115c0 24-19 49-43 49s-43-25-43-49 19-43 43-43 43 19 43 43z" />
          <path d="M83 115c0-12 7-22 17-27" fill="none" strokeOpacity=".6" />
        </>)}
        {object("present", <>
          <rect x="96" y="241" width="100" height="68" rx="3" />
          <path d="M147 234c-48 1-51-37-23-26 12 4 18 13 23 26Zm0 0c48 1 51-37 23-26-12 4-18 13-23 26Z" />
          <rect x="88" y="231" width="116" height="23" rx="4" />
          <path d="M138 233h17v76h-17z" />
        </>)}
        {object("cake", <>
          <path d="M235 238h168v53c0 15-37 24-84 24s-84-9-84-24z" />
          <ellipse cx="319" cy="238" rx="84" ry="22" />
          <path d="M236 265c9 12 18 12 27 0 10 12 20 12 30 0 9 12 18 12 26 0 10 12 20 12 30 0 9 12 18 12 27 0 9 12 18 12 26 0" fill="none" />
          <path d="M289 236v-29h10v32m15 4v-41h10v41m16-4v-32h10v29" />
          <path d="M294 204c-8-2-7-10 0-18 8 8 8 16 0 18Zm25-5c-8-2-7-10 0-18 8 8 8 16 0 18Zm26 5c-8-2-7-10 0-18 8 8 8 16 0 18Z" fill="#ffe064" />
        </>)}
        {object("cup", <>
          <path d="M494 264h20a15 15 0 0 1 0 30h-23v-9h22a6 6 0 0 0 0-12h-20z" />
          <path d="M441 257h59l-7 45c-1 6-10 9-22 9s-21-3-22-9z" />
          <ellipse cx="470" cy="257" rx="30" ry="8" />
        </>)}
        {object("party hat", <>
          <path d="m511 367-27 53c13 10 59 10 72 0l-27-53z" />
          <path d="m507 382 33 9m-42 8 51 9" fill="none" />
          <circle cx="520" cy="365" r="10" />
        </>)}
      </>}
    </svg>
  );
}
