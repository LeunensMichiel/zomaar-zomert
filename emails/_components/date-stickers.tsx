import { Fragment } from "react";
import { Img } from "react-email";

import { ASSETS_URL } from "../brands";

type Props = { days: string[]; month: string; assetsUrl?: string };

const STICKER =
  "border-ink mb-3 inline-block border-2 border-solid px-4 pt-2 pb-3 whitespace-nowrap [box-shadow:5px_5px_0_#1a1a1a]";

/** The date stickers of the home page. */
export function DateStickers({ days, month, assetsUrl = ASSETS_URL }: Props) {
  return (
    <>
      <span
        className={`${STICKER} bg-sticker mr-4 [transform:rotate(-3deg)] text-white`}
      >
        {days.map((day, i) => (
          <Fragment key={day}>
            {i > 0 && (
              <>
                {" "}
                <Img
                  src={`${assetsUrl}/zomert-play.png`}
                  alt=""
                  width={16}
                  height={22}
                  className="mx-1 inline-block align-baseline"
                />{" "}
              </>
            )}
            {day}
          </Fragment>
        ))}
      </span>{" "}
      <span
        className={`${STICKER} bg-sticker-soft text-ink [transform:rotate(2deg)]`}
      >
        {month}
      </span>
    </>
  );
}
