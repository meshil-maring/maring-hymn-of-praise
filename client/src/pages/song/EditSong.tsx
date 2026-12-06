import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import useNetworkStatus from "../../hooks/useNetworkStatus";
import Back from "../../assets/icons/back";

type Section = {
  type: string;
  lines: string[];
};

type SongParams = {
  id: number;
  title: string;
  key: string;
  sections: Section[];
};

const formatLyrics = (sections: Section[]) =>
  sections
    .map((section) => {
      const heading = section.type === "chorus" ? "Chorus" : "Verse";
      return `${heading}\n${section.lines.join("\n")}`;
    })
    .join("\n\n");

const EditSong = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const network = useNetworkStatus();
  const [song, setSong] = useState<SongParams | null>(null);
  const [originalSong, setOriginalSong] = useState<SongParams | null>(null);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");

  // fetching data from online
  useEffect(() => {
    if (!id) return;

    setLoading(true);
    setFetchError("");
    fetch(`${import.meta.env.VITE_SERVER_URL}/song/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error("Song could not be loaded.");
        return res.json();
      })
      .then((data) => {
        setSong(data);
        setOriginalSong(structuredClone(data));
      })
      .catch((err) => {
        console.error(err);
        setFetchError("Unable to load this song. Please try again.");
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleContribute = (event: React.FormEvent) => {
    event.preventDefault();
    if (!song) return;

    const params = new URLSearchParams({
      songId: String(song.id),
      changeType: "lyrics",
      originalText: originalSong ? formatLyrics(originalSong.sections) : "",
      suggestedText: formatLyrics(song.sections),
    });
    navigate(`/contribute/submit?${params.toString()}`);
  };

  return (
    <div className="h-screen flex flex-col">
      {!network && (
        <p className="bg-red-50 text-red-600 text-sm text-center py-2">
          Please try again! No Internet
        </p>
      )}

      <nav className="text-xl justify-between flex text-center items-center font-bold p-4">
        <button onClick={() => navigate(`/song/${id}`)} className="text-sm">
          <Back fill="currentColor" />
        </button>
        <p className="text-sm">
          {song?.id}. {song?.title}
        </p>
        <button></button>
      </nav>

      {loading ? (
        <p className="flex-1 flex items-center justify-center text-sm text-gray-400">
          Loading song...
        </p>
      ) : fetchError ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-3">
          <p className="text-sm text-red-500">{fetchError}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-5 py-2 rounded-xl bg-blue-950 text-white text-sm"
          >
            Retry
          </button>
        </div>
      ) : song ? (
        <form onSubmit={handleContribute} className="flex flex-col flex-1 min-h-0">
          <ul className="flex-1 overflow-y-auto min-h-0 pb-4">
            {song.sections.map((section, sIndex) => {
              const verseNumber =
                song.sections
                  .slice(0, sIndex)
                  .filter((item) => item.type !== "chorus").length + 1;

              return (
                <li key={sIndex} className="mb-4 mt-8 mx-4">
                  <p className="font-semibold mb-2 uppercase">
                    {section.type === "chorus"
                      ? "Chorus"
                      : `Verse ${verseNumber}`}
                  </p>

                  {section.lines.map((line, lIndex) => (
                    <textarea
                      key={lIndex}
                      rows={1}
                      onChange={(e) => {
                        const newSong = structuredClone(song);
                        newSong.sections[sIndex].lines[lIndex] = e.target.value;
                        setSong(newSong);
                      }}
                      value={line}
                      className="block resize-y border p-2 my-1 w-full bg-bg-white2 text-primary rounded outline-none focus:ring-2 focus:ring-blue-950/30"
                    />
                  ))}
                </li>
              );
            })}
          </ul>

          <button
            type="submit"
            disabled={!network}
            className="bg-blue-700 px-8 py-3 flex-none text-white w-fit mb-4 ml-4 cursor-pointer rounded-lg disabled:opacity-50"
          >
            Contribute
          </button>
        </form>
      ) : null}
    </div>
  );
};

export default EditSong;
