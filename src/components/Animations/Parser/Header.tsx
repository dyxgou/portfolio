import type { FunctionalComponent } from "preact";
import RestartIcon from "../Icons/Restart";
import PlayIcon from "../Icons/Play";
import NextIcon from "../Icons/Next";

const Header: FunctionalComponent = () => {
  return (
    <header className="flex items-center bg-slate-100 border-b border-gray-300 justify-between px-4 py-3">
      <span className="text-base text-gray-700 code">Parser Visualization</span>
      <div className="flex items-center gap-2 lexer-buttons">
        <button>
          <RestartIcon />
        </button>
        <button>
          <NextIcon />
        </button>
        <button>
          <PlayIcon />
        </button>
      </div>
    </header>
  );
};

export default Header;
