import owl from "@/app/icon.svg";

const starPath = "M0-40 9-10 40 0 9 10 0 40-9 10-40 0-9-10Z";

export function ExerciseOwl({ reaction }: { reaction: "correct" | "retry" }) {
  const celebrate = reaction === "correct";
  return (
    <svg className={`exercise-owl ${celebrate ? "owl-celebration" : "owl-retry"}`} viewBox="-140 -116 792 712" aria-hidden="true">
      <use href={`${owl.src}#owl-badge`} />
      <g className={celebrate ? "owl-jump" : undefined}>
        <use href={`${owl.src}#owl-body`} />
        <use className="owl-wing owl-wing-left" href={`${owl.src}#owl-left-wing`} />
        <use className="owl-wing owl-wing-right" href={`${owl.src}#owl-right-wing`} />
        <use href={`${owl.src}#owl-book`} />
        <g className="owl-head">
          <use href={`${owl.src}#owl-eye-whites`} />
          <use className="owl-pupils" href={`${owl.src}#owl-pupils`} />
          <use href={`${owl.src}#owl-face-details`} />
        </g>
      </g>
      {celebrate && (
        <>
          <g transform="translate(126 232)"><path className="owl-star owl-star-left" d={starPath} /></g>
          <g transform="translate(386 232)"><path className="owl-star owl-star-right" d={starPath} /></g>
          <g transform="translate(256 92)"><path className="owl-star owl-star-top" d={starPath} /></g>
        </>
      )}
    </svg>
  );
}
