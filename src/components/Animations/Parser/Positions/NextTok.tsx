import type { FunctionalComponent } from "preact";
import DownArrow from "../../Icons/DownArrow";

const ReadPos: FunctionalComponent = ({}) => {
  return (
    <div className="token-placement transition-transform w-fit relative flex flex-col items-center code text-[10px] sm:text-xs">
      <span>NextTok</span>
      <DownArrow />
    </div>
  );
};

export default ReadPos;
