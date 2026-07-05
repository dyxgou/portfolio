import type { FunctionalComponent } from "preact";
import UpArrow from "../../Icons/UpArrow";

const CurTok: FunctionalComponent = ({}) => {
  return (
    <div className="transition-transform w-fit code text-[10px] sm:text-xs text-blue-500 flex flex-col items-center">
      <UpArrow />
      <span>CurTok</span>
    </div>
  );
};

export default CurTok;
