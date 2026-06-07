import { memo } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

import StarIcon from "../../assets/icons/star";
import { COLORS } from "../../constants/color";

type ListItemProps = {
  title: string;
  id: string | number;
  even: boolean;
  addBookmark: any;
  removeBookmark: any;
  isBookmark: any;
};

const ListItem = ({
  title,
  id,
  even,
  addBookmark,
  removeBookmark,
  isBookmark,
}: ListItemProps) => {
  const navigate = useNavigate();

  return (
    <motion.li
      className="flex justify-between pr-4 py-2 z-0"
      style={{
        backgroundColor: `${even ? COLORS.bgAlpha : "transparent"}`,
      }}
      whileHover={{ x: 4, backgroundColor: "#ffd70022" }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
    >
      <button
        onClick={() => navigate(`/song/${id}`)}
        className="flex  gap-4 items-center grow"
      >
        <motion.label
          className="bg-yellow py-1 rounded-r-md w-10 text-center flex-none cursor-pointer"
          whileHover={{ scale: 1.1 }}
          transition={{ type: "spring", stiffness: 400, damping: 15 }}
        >
          {id}
        </motion.label>
        <p className="text-start grow">{title}</p>
      </button>

      <motion.button
        onClick={() =>
          isBookmark ? removeBookmark(String(id)) : addBookmark(id, title)
        }
        whileTap={{ scale: 1.4, rotate: 20 }}
        transition={{ type: "spring", stiffness: 500, damping: 15 }}
      >
        <StarIcon fill={isBookmark ? "black" : "transparent"} />
      </motion.button>
    </motion.li>
  );
};

export default memo(ListItem);
