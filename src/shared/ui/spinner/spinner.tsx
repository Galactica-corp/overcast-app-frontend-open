const LINES = [
  { d: "M13 2.16675V6.50008", delay: "0s" },                 // top (12)
  { d: "M20.6683 5.41668L17.6041 8.48081", delay: "-0.7s" }, // top-right (1:30)
  { d: "M23.8333 13.0001H19.5", delay: "-0.6s" },            // right (3)
  { d: "M20.6683 20.6684L17.6041 17.6042", delay: "-0.5s" }, // bottom-right (4:30)
  { d: "M13 19.5001V23.8334", delay: "-0.4s" },              // bottom (6)
  { d: "M5.33166 20.6684L8.39579 17.6042", delay: "-0.3s" }, // bottom-left (7:30)
  { d: "M6.49996 13.0001H2.16663", delay: "-0.2s" },         // left (9)
  { d: "M5.33166 5.41668L8.39579 8.48081", delay: "-0.1s" }, // top-left (10:30)
];

export const Spinner = () => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="26"
      height="26"
      viewBox="0 0 26 26"
      fill="none"
    >
      {LINES.map(({ d, delay }, i) => (
        <path
          key={i}
          d={d}
          stroke="#F27451"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="animate-spinner-fade"
          style={{ animationDelay: delay }}
        />
      ))}
    </svg>
  );
};
