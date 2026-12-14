import { MAN_PAGES } from "@/lib/man-pages";
const docs: Record<string, string[]> = {
  git: [
    "track changes in a project",
    "git COMMAND [OPTIONS] [PATHS]",
    "A repository holds a history of snapshots. Your working directory contains the files you edit. The index stages the next snapshot. A commit records that snapshot on the current branch. Use status to compare these states before committing.",
    "init               Start a repository here.\nstatus             Show staged and unstaged changes.\nadd PATH           Stage a file or directory.\ncommit -m MESSAGE  Record staged changes. Quote messages with spaces.\nlog                Read commit history.\nbranch             List or create branches.\ncheckout -b NAME   Start and switch to a branch.\nmerge NAME         Integrate changes from a branch.\nremote -v          Inspect remotes.\npush               Update a remote branch.\npull               Fetch and integrate upstream changes.",
  ],
  wc: [
    "count lines, words and bytes",
    "wc [OPTION]... [FILE]...\nwc [OPTION]... --files0-from=F",
    "Without a selection, prints lines, words and bytes. A named input adds its filename. Standard input has no filename.",
    "-l    Count newline characters.\n-w    Count whitespace-separated words.\n-c    Count bytes.",
  ],
  head: [
    "read the beginning of a stream",
    "head [options] [file]",
    "Shows the first ten lines by default.",
    "-n N    Keep the first N lines.",
  ],
  tail: [
    "read the end of a stream",
    "tail [options] [file]",
    "Shows the last ten lines in input order by default.",
    "-n N    Keep the final N lines.",
  ],
  rev: [
    "reverse individual lines",
    "rev [file]",
    "Reverse the characters in each input line independently. The sequence of lines is unchanged.",
    "No options are required.",
  ],
  nl: [
    "number lines",
    "nl [options] [file]",
    "By default, numbers nonempty lines starting at one. The default separator is a tab.",
    "-b a    Number every line, including blank lines.\n-w N    Set the width of the number field to N.\n-s STR  Use STR as the separator after each number.",
  ],
  cut: [
    "extract selected positions from each line",
    "cut OPTION... [file]",
    "Choose a selection mode. Lists use positions starting at 1. Separate positions with commas. A range such as 2-5 selects positions two through five.",
    "-b LIST, --bytes=LIST       Select byte positions.\n-c LIST, --characters=LIST  Select character positions.\n-d SEP, --delimiter=SEP     Use SEP as the field separator instead of a tab.\n-f LIST, --fields=LIST      Select fields by position.",
  ],
  tr: [
    "translate or delete characters",
    "tr [options] SET1 [SET2]",
    "Reads standard input. To translate, give two sets in corresponding order. A range such as a-z represents consecutive characters. Quote sets containing spaces.",
    "-d     Delete characters belonging to SET1.\n-s     Squeeze adjacent repeats of selected characters.",
  ],
  sort: [
    "arrange lines by one or more keys",
    "sort [options] [file]",
    "Without keys, compare whole lines. Fields are normally separated by whitespace. Keys are applied in order to resolve ties.",
    "-t SEP    Set a field separator.\n-k A,B    Compare fields A through B, counting from 1. Append n or r to a key for numeric or reversed comparison on that key.\n-n        Compare numeric values.\n-r        Reverse comparison order.\n-u        Produce unique lines.",
  ],
  uniq: [
    "group consecutive identical lines",
    "uniq [options] [file]",
    "Only consecutive lines are compared. Separate occurrences form separate groups. Sort first when order is unimportant and all occurrences should be brought together.",
    "-c    Prefix each group with its occurrence count.\n-d    Show only repeated groups.\n-u    Show only groups that occur once.",
  ],
  paste: [
    "join corresponding lines",
    "paste [options] file...",
    "Normally combines the first line of each file into the first row and continues in parallel. Tabs separate values by default.",
    "-d LIST   Cycle through the supplied delimiters.\n-s        Process one file at a time, joining its lines serially.",
  ],
  grep: [
    "select matching lines",
    "grep [options] PATTERN [file]",
    "The pattern selects lines of text. Output preserves the original order. A search with no matches returns status 1.",
    "-i    Ignore case.\n-v    Invert the match.\n-n    Prefix each match with its original line number.\n-c    Show a count of matching lines.",
  ],
  find: [
    "walk a directory tree",
    "find DIRECTORY [tests]",
    "Examines entries below a starting directory. Quote wildcards so the shell passes them to find. The order of traversal is not a sorting guarantee.",
    "-type f       Select regular files.\n-type d       Select directories.\n-name GLOB    Match a basename using a wildcard pattern. * matches zero or more characters.",
  ],
  diff: [
    "compare two files line by line",
    "diff [options] OLD NEW",
    "Default output uses a for additions, d for deletions and c for changes. The numbers refer to positions in each file.",
    "-q    Report only whether files differ.\n-u    Show unified differences.",
    "0 for equal files, 1 for differences, higher for errors.",
  ],
  comm: [
    "compare sorted input files",
    "comm [options] FIRST SECOND",
    "Inputs must be sorted consistently. Column 1 contains lines unique to the first input. Column 2 contains lines unique to the second. Column 3 contains shared lines.",
    "-1    Suppress the first column.\n-2    Suppress the second column.\n-3    Suppress the third column.\nSuppression options can be combined.",
  ],
  du: [
    "summarise file space",
    "du [options] [path]",
    "Traverses directories and reports their sizes. This lab models logical sizes in units of 1024 bytes, rounded up.",
    "-s    Show only a summary for each argument.\n-a    Include individual files.\n-h    Use readable size units.",
  ],
  tar: [
    "inspect a tape archive",
    "tar MODE -f ARCHIVE",
    "A tar archive contains a sequence of members. This lab supports listing uncompressed course archives. Creation and extraction are outside this exercise.",
    "-t, --list     Print the names of archive members.\n-f, --file     Use the archive specified by the next argument.\nShort options may be combined when the file option comes last.",
  ],
  gzip: [
    "compress a file",
    "gzip [options] FILE",
    "Creates a gzip stream in a file ending in .gz. The source is removed by default. The practice environment supports compression of a single file.",
    "-k, --keep    Keep the input file after compression.",
  ],
  tee: [
    "copy standard input to files and standard output",
    "tee [options] [file...]",
    "Reads from standard input. Every line is sent both to the output files and to standard output. By default, existing files are overwritten.",
    "-a    Append to existing destinations.",
  ],
  awk: [
    "process structured records",
    "awk [options] 'program' [file]",
    "A program contains actions in braces. Each action runs on every matching line. $0 means the full record. $1, $2 and so on select individual fields. Quote the program with single quotes.",
    "-F SEP        Use SEP as the field separator.\n{ action }    Run once per record.\nVAR += VALUE  Add a value to a variable.\nEND { ... }   Run once after the last input row.\nprint EXPR    Send a value to standard output.",
  ],
  sed: [
    "transform a stream of text",
    "sed 'script' [file]",
    "Applies the script to each input line. Unmodified lines are normally printed too. Single quotes preserve the script.",
    "s/old/new/     Substitute the first match on each line.\ns/old/new/g    Use global substitution on every line.\n-n             Disable automatic printing.",
  ],
  xargs: [
    "build commands from input words",
    "xargs [options] COMMAND [arguments]",
    "Reads whitespace-separated arguments from standard input, groups them and invokes the supplied command once per group.",
    "-n N    Limit the number of incoming arguments per invocation. The last group may be shorter.",
  ],
  man: [
    "read a lab reference",
    "man NAME",
    "Enter the utility name after man. The reader stays in place while the terminal session is paused.",
    "/    Find text\nn    Next match\nN    Previous match\ng    Top\nG    Bottom\nq    Return to your prompt",
  ],
};
import { reference, builtin } from "@/public/discovery/reference";
const ref: Record<string, string> = reference,
  built: Record<string, string> = builtin;
export const names = Array.from(
  new Set([
    ...Object.keys(docs),
    ...Object.keys(ref),
    ...Object.keys(built),
    ...Object.keys(MAN_PAGES),
  ]),
).sort();
const samples: Record<string, string> = {
  git: 'git status\ngit add README.md\ngit commit -m "Explain installation"',
  wc: "wc notes.txt\nwc -m poem.txt\nprintf 'red blue\\n' | wc -w",
  cut: "cut -c 1-3 codes.txt",
  head: "head -n 2 events.log",
  tail: "tail -n 2 events.log",
  tr: "printf 'red' | tr a-z A-Z",
  sort: "sort names.txt",
  uniq: "uniq names.txt",
  rev: "echo abc | rev",
  nl: "nl poem.txt",
  paste: "paste first.txt last.txt",
  diff: "diff old.txt new.txt",
  comm: "comm a.sorted b.sorted",
  du: "du .",
  tee: "echo ready | tee state.txt",
  grep: "grep blue colors.txt",
  find: "find . -name '*.md'",
  tar: "tar -tf examples.tar",
  gzip: "gzip notes.txt",
  awk: "awk '{print $1}' roster.txt",
  sed: "sed 's/blue/red/' colors.txt",
  xargs: "echo hello | xargs echo",
  which: "which sort",
  man: "man sort",
};
function summary(n: string) {
  return (
    docs[n]?.[0] ||
    MAN_PAGES[n]?.summary ||
    built[n]?.split("\n")[1]?.trim() ||
    ref[n]?.split("\n")[1] ||
    n
  );
}
export function pageFor(n: string) {
  if (!names.includes(n)) return "";
  const known = MAN_PAGES[n],
    info = docs[n];
  const intro =
    n === "wc"
      ? "Read each named file or read standard input when no file is supplied. A dash means standard input. The default counts are newlines, words and bytes. The last line contributes to the line count only if it ends in a newline. Words are separated by whitespace. A UTF-8 character can occupy multiple bytes.\n\nCounts appear in the order lines, words, characters, bytes and maximum display width. A named input adds its name. Multiple inputs normally add a total row. For maximum width the total is the largest width, not a sum."
      : info?.[2] ||
        known?.sections.find((x) => x.heading === "DESCRIPTION")?.body ||
        built[n] ||
        ref[n];
  const chunks = [
    "NAME",
    n + " — " + summary(n),
    "SYNOPSIS",
    info?.[1] ||
      known?.synopsis ||
      built[n]?.split("\n")[0] ||
      ref[n]?.split("\n")[0],
    "DESCRIPTION",
    intro,
  ];
  if (ref[n] || info?.[3]) chunks.push("OPTIONS & USAGE", ref[n] || info[3]);
  if (built[n] && ref[n]) chunks.push("BASH BUILTIN", built[n]);
  if (n === "wc")
    chunks.push(
      "INPUT AND OUTPUT",
      "A file operand reads a named file. With no operands the utility reads the pipeline or redirected input. Counts go to standard output and diagnostics to standard error. Lines without a final newline still contribute words and bytes.",
      "ENVIRONMENT",
      "In GNU wc, LC_CTYPE controls how byte sequences are interpreted as characters. POSIXLY_CORRECT can change which characters count as whitespace. The lab uses UTF-8.",
    );
  else if (known?.environmentNotes)
    chunks.push("ENVIRONMENT", known.environmentNotes);
  if (samples[n]) chunks.push("EXAMPLES", samples[n]);
  else if (known)
    for (const section of known.sections)
      if (
        !["NAME", "SYNOPSIS", "DESCRIPTION", "OPTIONS", "EXIT STATUS"].includes(
          section.heading,
        )
      )
        chunks.push(section.heading, section.body);
  chunks.push(
    "EXIT STATUS",
    info?.[4] ||
      known?.sections.find((x) => x.heading === "EXIT STATUS")?.body ||
      "Zero usually indicates success. Check the diagnostic on failure.",
    "LAB SUPPORT",
    n === "wc"
      ? "The practice shell handles UTF-8 text. Display widths and locale-specific whitespace can differ from GNU wc."
      : n === "tar"
        ? "The lab supports listing a named tar archive only."
        : n === "gzip"
          ? "The lab compresses a named file and supports -k or --keep."
          : "This offline reference describes the original utility. Some flags, shell features and environment settings are unavailable in the practice shell.",
    "SEE ALSO",
    n === "wc"
      ? "cat, head, tail, nl, sort"
      : "Use apropos WORD to search related commands.",
  );
  return chunks.join("\n\n");
}
export function lookup(
  line: string,
): { page?: string; output?: string; note?: string } | undefined {
  const [op, arg, ...extra] = line.split(/\s+/);
  if (line === "help")
    return {
      output:
        "SNAI shell help\nman NAME · searchable manual     NAME --help · usage\nhelp NAME · builtin or utility reference     info NAME · lab guide\nwhatis NAME · summary     apropos WORD · search descriptions\ntype NAME · command type     which NAME · executable path\nRun a lookup to see the manual in Output. Press / to search.\n\nReference index\n" +
        names.join("  "),
    };
  if (op === "apropos" || (op === "man" && arg === "-k")) {
    const word = (op === "man" ? extra.join(" ") : [arg, ...extra].join(" "))
      .trim()
      .toLowerCase();
    return {
      output: word
        ? names
            .map((x) => x + " — " + summary(x))
            .filter((x) => x.toLowerCase().includes(word))
            .join("\n") || "No matching references."
        : "Usage: apropos WORD",
    };
  }
  if (!["man", "help", "whatis", "info"].includes(op) || /[|;<>]/.test(line))
    return;
  const name = op === "man" && arg === "1" ? extra[0] : arg;
  if (!name) return { output: "Usage: " + op + " NAME" };
  if (!names.includes(name))
    return {
      output:
        "No lab entry for " + name + ". Type help for the reference index.",
    };
  if (op === "whatis") return { output: name + " — " + summary(name) };
  if (op === "help" && built[name]) return { output: built[name] };
  return {
    page: name,
    note:
      op === "help"
        ? name +
          " is an external command. Bash help covers builtins. SNAI opened the reference for you. Try man " +
          name +
          " or " +
          name +
          " --help."
        : op === "info"
          ? "Offline SNAI reference · GNU Info is unavailable here."
          : undefined,
  };
}
