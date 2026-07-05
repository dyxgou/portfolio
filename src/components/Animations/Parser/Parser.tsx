import type { FunctionalComponent } from "preact";
import Header from "./Header";
import LexerTokens from "@/pages/projects/redis/lexer/_components/LexerTokens";
import CurTok from "./Positions/CurTok";
import NextTok from "./Positions/NextTok";

const Parser: FunctionalComponent = () => {
  return (
    <div className="rounded-lg border border-gray-300 bg-white overflow-hidden">
      <Header />

      <div className="py-12">
        <NextTok />
        <LexerTokens command="SET username Alejandro EX 20" />
        <CurTok />
      </div>

      {/* <div className="py-12"> */}
      {/* <ReadPos commandKind={commandKind} currentPos={readPos} /> */}
      {/* <Command */}
      {/* commandKind={commandKind} */}
      {/* commandLength={command.length} */}
      {/* tokens={tokens} */}
      {/* readPos={readPos} */}
      {/* /> */}
      {/* <Pos commandKind={commandKind} currentPos={pos} /> */}
      {/* </div> */}
      {/*  */}
      {/* <Tokens tokens={tokens} pos={pos} readPos={readPos} /> */}
    </div>
  );
};

export default Parser;
