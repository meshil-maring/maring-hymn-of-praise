interface Props {
  active: "song" | "tune";
  onChange: (type: "song" | "tune") => void;
}

const TypeSelect = ({ active, onChange }: Props) => {
  return (
    <div className="flex rounded-lg mx-auto bg-bg-alpha mt-2 justify-start shadow-inner">
      <button
        className={`${
          active === "song" ? "rounded-l-lg bg-active text-white m-0.5" : "text-primary/60"
        } px-6 py-1 text-sm font-medium transition-colors`}
        onClick={() => onChange("song")}
      >
        Song
      </button>

      <button
        className={`${
          active === "tune" ? "rounded-r-lg bg-active text-white m-0.5" : "text-primary/60"
        } px-6 py-1 text-sm font-medium transition-colors`}
        onClick={() => onChange("tune")}
      >
        Tune
      </button>
    </div>
  );
};

export default TypeSelect;
