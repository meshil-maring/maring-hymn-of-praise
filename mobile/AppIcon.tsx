import Svg, { Circle, Path } from "react-native-svg";

type IconName =
  | "back"
  | "left"
  | "menu"
  | "more"
  | "play"
  | "plus"
  | "right"
  | "search"
  | "star"
  | "minus";

type AppIconProps = {
  name: IconName;
  size?: number;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
};

const STAR_PATH =
  "M10.1437 7.12758C10.9303 5.16658 11.3236 4.18608 12 4.18608C12.6763 4.18608 13.0696 5.16658 13.8562 7.12758L13.8928 7.2189C14.3372 8.32676 14.5594 8.8807 15.0123 9.21739C15.4651 9.55407 16.0596 9.60731 17.2485 9.71379L17.4634 9.73304C19.4092 9.9073 20.3822 9.99443 20.5903 10.6134C20.7985 11.2324 20.076 11.8897 18.6309 13.2044L18.1487 13.6432C17.4172 14.3087 17.0514 14.6415 16.8809 15.0776C16.8491 15.159 16.8227 15.2423 16.8018 15.3271C16.6897 15.7818 16.7968 16.2645 17.0111 17.23L17.0777 17.5305C17.4714 19.3048 17.6682 20.192 17.3246 20.5747C17.1961 20.7177 17.0292 20.8206 16.8438 20.8712C16.3476 21.0066 15.6431 20.4326 14.2342 19.2845C13.309 18.5306 12.8464 18.1537 12.3153 18.0689C12.1064 18.0355 11.8935 18.0355 11.6846 18.0689C11.1535 18.1537 10.6909 18.5306 9.76577 19.2845C8.35681 20.4326 7.65234 21.0066 7.15614 20.8712C6.97072 20.8206 6.80381 20.7177 6.67538 20.5747C6.33171 20.192 6.52854 19.3048 6.92222 17.5305L6.98889 17.23C7.2031 16.2645 7.31021 15.7818 7.19815 15.3271C7.17725 15.2423 7.15081 15.159 7.11901 15.0776C6.94854 14.6415 6.58279 14.3087 5.85128 13.6432L5.369 13.2044C3.92395 11.8897 3.20143 11.2324 3.40961 10.6134C3.61779 9.99443 4.5907 9.9073 6.53651 9.73304L6.75145 9.71379C7.94036 9.60731 8.53482 9.55407 8.98767 9.21739C9.44052 8.8807 9.66272 8.32676 10.1071 7.21889L10.1437 7.12758Z";
const BACK_PATH =
  "M4 10L3.46967 10.5303L2.93934 10L3.46967 9.46967L4 10ZM20.75 18C20.75 18.4142 20.4142 18.75 20 18.75C19.5858 18.75 19.25 18.4142 19.25 18L20.75 18ZM8.46967 15.5303L3.46967 10.5303L4.53033 9.46967L9.53033 14.4697L8.46967 15.5303ZM3.46967 9.46967L8.46967 4.46967L9.53033 5.53033L4.53033 10.5303L3.46967 9.46967ZM4 9.25L14 9.25L14 10.75L4 10.75L4 9.25ZM20.75 16L20.75 18L19.25 18L19.25 16L20.75 16ZM14 9.25C17.7279 9.25 20.75 12.2721 20.75 16L19.25 16C19.25 13.1005 16.8995 10.75 14 10.75L14 9.25Z";

export default function AppIcon({
  name,
  size = 24,
  fill = "none",
  stroke = "#080808",
  strokeWidth = 1.5,
}: AppIconProps) {
  const viewBox =
    name === "menu"
      ? "0 0 35 35"
      : name === "plus" || name === "minus"
        ? "0 0 48 48"
        : "0 0 24 25";

  return (
    <Svg width={size} height={size} viewBox={viewBox} fill={fill}>
      {name === "menu" ? (
        <>
          <Path
            d="M7.29169 10.2083H27.7084"
            stroke={stroke}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
          <Path
            d="M7.29169 17.5H27.7084"
            stroke={stroke}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
          <Path
            d="M7.29169 24.7917H27.7084"
            stroke={stroke}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
        </>
      ) : name === "search" ? (
        <>
          <Circle
            cx="11"
            cy="11.5"
            r="7"
            stroke={stroke}
            strokeWidth={strokeWidth}
          />
          <Path
            d="M20 20.5L17 17.5"
            stroke={stroke}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
        </>
      ) : name === "more" ? (
        <>
          <Circle cx="12" cy="6" r="1.5" fill={fill} />
          <Circle cx="12" cy="12" r="1.5" fill={fill} />
          <Circle cx="12" cy="18" r="1.5" fill={fill} />
        </>
      ) : name === "back" ? (
        <Path d={BACK_PATH} fill={fill} />
      ) : name === "play" ? (
        <Path
          d="M8 6L18 12L8 18V6Z"
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : name === "left" || name === "right" ? (
        <Path
          d={name === "left" ? "M15.5 18L9.5 12L15.5 6" : "M9.5 6L15.5 12L9.5 18"}
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : name === "plus" || name === "minus" ? (
        <Path
          d={name === "plus" ? "M24 10V38M10 24H38" : "M10 24H38"}
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : (
        <Path
          d={STAR_PATH}
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
        />
      )}
    </Svg>
  );
}
