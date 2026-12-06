export interface ManSection {
  heading: string;
  body: string;
}

export interface ManPageEntry {
  name: string;
  section: number;
  summary: string;
  synopsis: string;
  sections: ManSection[];
  environmentNotes: string;
}

export interface ManualExercise {
  id: string;
  command: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export const MAN_PAGES: Record<string, ManPageEntry> = {
  grep: {
    name: "grep",
    section: 1,
    summary: "print lines that match patterns",
    synopsis: "grep [OPTION...] PATTERNS [FILE...]",
    sections: [
      { heading: "NAME", body: "grep - print lines that match patterns" },
      { heading: "SYNOPSIS", body: "grep [OPTION...] PATTERNS [FILE...]" },
      {
        heading: "DESCRIPTION",
        body: "grep searches each named FILE (or standard input if no FILE is given) for lines containing a match to the given PATTERNS. By default, grep prints the matching lines.",
      },
      {
        heading: "OPTIONS",
        body: [
          "-i, --ignore-case       Ignore case distinctions in patterns and input data, so 'Error', 'ERROR', and 'error' all match.",
          "-v, --invert-match      Invert the sense of matching, to select non-matching lines.",
          "-n, --line-number       Prefix each line of output with the 1-based line number within its input file.",
          "-c, --count             Suppress normal output; instead print a count of matching lines for each input file.",
          "-w, --word-regexp       Select only those lines containing matches that form whole words.",
          "-r, --recursive         Read all files under each directory recursively.",
        ].join("\n"),
      },
      {
        heading: "EXAMPLES",
        body: [
          "grep -in \"error\" app.log         Match 'error' ignoring case and print original line numbers.",
          "grep -iv \"debug\" app.log         Print every line that does NOT contain 'debug' (case-insensitive).",
          "grep -c \"WARN\" events.txt        Count lines containing 'WARN'.",
        ].join("\n"),
      },
      {
        heading: "EXIT STATUS",
        body: "0 if a line is selected, 1 if no lines were selected, and 2 if an error occurred.",
      },
      { heading: "SEE ALSO", body: "sort(1), wc(1), find(1), cat(1)" },
    ],
    environmentNotes:
      "GNU/Linux supports long options like --ignore-case anywhere before or after arguments; macOS BSD grep also supports -i, -v, -n, -c, -w, and -r, though options should appear before file arguments.",
  },
  sort: {
    name: "sort",
    section: 1,
    summary: "sort lines of text files",
    synopsis: "sort [OPTION]... [FILE]...",
    sections: [
      { heading: "NAME", body: "sort - sort lines of text files" },
      { heading: "SYNOPSIS", body: "sort [OPTION]... [FILE]..." },
      {
        heading: "DESCRIPTION",
        body: "Write sorted concatenation of all FILE(s) to standard output. With no FILE, read standard input.",
      },
      {
        heading: "OPTIONS",
        body: [
          "-r, --reverse           Reverse the result of comparisons (descending order).",
          "-n, --numeric-sort      Compare according to string numerical value (so 2 comes before 10).",
          "-u, --unique            Suppress duplicate lines, outputting only unique lines.",
        ].join("\n"),
      },
      {
        heading: "EXAMPLES",
        body: [
          "sort names.txt                   Sort lines alphabetically ascending (A -> Z).",
          "sort -r scores.txt               Sort lines in reverse order.",
          "sort -u tags.txt | wc -l         Count unique lines.",
        ].join("\n"),
      },
      { heading: "EXIT STATUS", body: "0 on success, non-zero on error." },
      { heading: "SEE ALSO", body: "uniq(1), grep(1), wc(1)" },
    ],
    environmentNotes:
      "Supported consistently across GNU/Linux and macOS with -r, -n, and -u.",
  },
  wc: {
    name: "wc",
    section: 1,
    summary: "print newline, word, and byte counts for each file",
    synopsis: "wc [OPTION]... [FILE]...",
    sections: [
      {
        heading: "NAME",
        body: "wc - print newline, word, and byte counts for each file",
      },
      { heading: "SYNOPSIS", body: "wc [OPTION]... [FILE]..." },
      {
        heading: "DESCRIPTION",
        body: "Print newline, word, and byte counts for each FILE, and a total line if more than one FILE is specified. With no FILE, read standard input.",
      },
      {
        heading: "OPTIONS",
        body: [
          "-l, --lines             Print only the newline (line) counts.",
          "-w, --words             Print only the word counts.",
          "-c, --bytes             Print only the byte counts.",
        ].join("\n"),
      },
      {
        heading: "EXAMPLES",
        body: [
          "wc -l report.txt                 Count lines in report.txt (includes filename).",
          "cat report.txt | wc -l           Count lines from stdin (prints number only).",
        ].join("\n"),
      },
      { heading: "SEE ALSO", body: "grep(1), sort(1), head(1), tail(1)" },
    ],
    environmentNotes:
      "Passing a filename prints `<count> <filename>`; piping via stdin prints just `<count>`.",
  },
  head: {
    name: "head",
    section: 1,
    summary: "output the first part of files",
    synopsis: "head [OPTION]... [FILE]...",
    sections: [
      { heading: "NAME", body: "head - output the first part of files" },
      { heading: "SYNOPSIS", body: "head [-n COUNT] [FILE...]" },
      {
        heading: "DESCRIPTION",
        body: "Print the first 10 lines of each FILE to standard output. With no FILE, read standard input.",
      },
      {
        heading: "OPTIONS",
        body: "-n K                    Print the first K lines instead of the first 10.",
      },
      {
        heading: "EXAMPLES",
        body: "head -n 5 access.log             Show the first 5 lines of access.log.",
      },
      { heading: "SEE ALSO", body: "tail(1), cat(1)" },
    ],
    environmentNotes: "-n K works identically on both GNU/Linux and macOS.",
  },
  tail: {
    name: "tail",
    section: 1,
    summary: "output the last part of files",
    synopsis: "tail [OPTION]... [FILE]...",
    sections: [
      { heading: "NAME", body: "tail - output the last part of files" },
      { heading: "SYNOPSIS", body: "tail [-n COUNT] [FILE...]" },
      {
        heading: "DESCRIPTION",
        body: "Print the last 10 lines of each FILE to standard output. With no FILE, read standard input.",
      },
      {
        heading: "OPTIONS",
        body: "-n K                    Output the last K lines instead of the last 10.",
      },
      {
        heading: "EXAMPLES",
        body: "tail -n 3 system.log             Show the last 3 lines of system.log.",
      },
      { heading: "SEE ALSO", body: "head(1), cat(1)" },
    ],
    environmentNotes: "-n K works identically on both GNU/Linux and macOS.",
  },
  cat: {
    name: "cat",
    section: 1,
    summary: "concatenate files and print on the standard output",
    synopsis: "cat [OPTION]... [FILE]...",
    sections: [
      {
        heading: "NAME",
        body: "cat - concatenate files and print on the standard output",
      },
      { heading: "SYNOPSIS", body: "cat [OPTION]... [FILE]..." },
      {
        heading: "DESCRIPTION",
        body: "Concatenate FILE(s) to standard output.",
      },
      {
        heading: "OPTIONS",
        body: "-n, --number            Number all output lines starting at 1.",
      },
      {
        heading: "EXAMPLES",
        body: "cat -n notes.txt                 Print notes.txt with line numbers.",
      },
      { heading: "SEE ALSO", body: "head(1), tail(1), grep(1)" },
    ],
    environmentNotes: "Supported cleanly on both GNU/Linux and macOS.",
  },
  chmod: {
    name: "chmod",
    section: 1,
    summary: "change file mode bits (permissions)",
    synopsis: "chmod [MODE] FILE...",
    sections: [
      { heading: "NAME", body: "chmod - change file mode bits" },
      { heading: "SYNOPSIS", body: "chmod [MODE] FILE..." },
      {
        heading: "DESCRIPTION",
        body: "chmod changes the file mode bits of each given file according to MODE, which can be a 3-digit octal number (e.g., 755, 644, 600, 444, 000) or a symbolic change (+x, -w, u+w).",
      },
      {
        heading: "OPTIONS",
        body: [
          "Octal digits: read (4) + write (2) + execute (1) for Owner, Group, Others.",
          "755 (rwxr-xr-x)         Executable script or traversable directory.",
          "644 (rw-r--r--)         Standard readable/writable owner file.",
          "600 (rw-------)         Private owner-only secret/report.",
          "555 (r-xr-xr-x)         Read-only directory (blocks creating/moving/deleting entries inside).",
          "444 (r--r--r--)         Read-only file.",
          "000 (---------)         No permissions.",
        ].join("\n"),
      },
      {
        heading: "EXAMPLES",
        body: [
          "chmod 755 start.sh               Make start.sh executable by owner and readable/executable by others.",
          "chmod 444 notice.txt             Make notice.txt read-only.",
        ].join("\n"),
      },
      { heading: "SEE ALSO", body: "ls(1), cp(1), mv(1)" },
    ],
    environmentNotes:
      "Use `man 1 chmod` when a system also has a C library `chmod(2)` manual entry.",
  },
  cp: {
    name: "cp",
    section: 1,
    summary: "copy files and directories",
    synopsis: "cp [OPTION]... SOURCE DEST",
    sections: [
      { heading: "NAME", body: "cp - copy files and directories" },
      { heading: "SYNOPSIS", body: "cp [-r] SOURCE DEST" },
      {
        heading: "DESCRIPTION",
        body: "Copy SOURCE to DEST, or multiple SOURCE(s) to DIRECTORY, preserving the original SOURCE intact.",
      },
      {
        heading: "OPTIONS",
        body: "-r, -R, --recursive     Copy directories recursively.",
      },
      {
        heading: "EXAMPLES",
        body: [
          "cp raw.txt backup/raw.txt        Copy raw.txt while keeping raw.txt untouched.",
          "cp -r src/ backup_src/           Copy an entire directory recursively.",
        ].join("\n"),
      },
      { heading: "SEE ALSO", body: "mv(1), rm(1)" },
    ],
    environmentNotes: "Supported on GNU/Linux and macOS.",
  },
  mv: {
    name: "mv",
    section: 1,
    summary: "move (rename) files",
    synopsis: "mv SOURCE DEST",
    sections: [
      { heading: "NAME", body: "mv - move (rename) files" },
      { heading: "SYNOPSIS", body: "mv SOURCE DEST" },
      {
        heading: "DESCRIPTION",
        body: "Rename SOURCE to DEST, or move SOURCE(s) into a target DIRECTORY. Requires write permission on both parent directories (and on a directory itself when moving it).",
      },
      { heading: "SEE ALSO", body: "cp(1), chmod(1), rm(1)" },
    ],
    environmentNotes: "Supported on GNU/Linux and macOS.",
  },
  rm: {
    name: "rm",
    section: 1,
    summary: "remove files or directories",
    synopsis: "rm [OPTION]... [FILE]...",
    sections: [
      { heading: "NAME", body: "rm - remove files or directories" },
      { heading: "SYNOPSIS", body: "rm [-r] [-f] FILE..." },
      {
        heading: "OPTIONS",
        body: [
          "-r, -R                  Remove directories and their contents recursively.",
          "-f                      Ignore nonexistent files and never prompt.",
        ].join("\n"),
      },
      { heading: "SEE ALSO", body: "rmdir(1), mv(1)" },
    ],
    environmentNotes: "Deletion is permanent—there is no Trash bin in CLI.",
  },
  rmdir: {
    name: "rmdir",
    section: 1,
    summary: "remove empty directories",
    synopsis: "rmdir DIRECTORY...",
    sections: [
      { heading: "NAME", body: "rmdir - remove empty directories" },
      {
        heading: "DESCRIPTION",
        body: "Remove DIRECTORY(ies) only if they are completely empty.",
      },
      { heading: "SEE ALSO", body: "rm(1), mkdir(1)" },
    ],
    environmentNotes: "Safer than `rm -r` when cleaning up empty folders.",
  },
  find: {
    name: "find",
    section: 1,
    summary: "search for files in a directory hierarchy",
    synopsis: "find [PATH] [-type f|d] [-name PATTERN]",
    sections: [
      {
        heading: "NAME",
        body: "find - search for files in a directory hierarchy",
      },
      {
        heading: "SYNOPSIS",
        body: "find [PATH] [-type f|d] [-name PATTERN]",
      },
      {
        heading: "OPTIONS",
        body: [
          "-type f                 Match regular files only.",
          "-type d                 Match directories only.",
          "-name PATTERN           Match filename against wildcard PATTERN (e.g. '*.log').",
        ].join("\n"),
      },
      {
        heading: "EXAMPLES",
        body: "find . -type f -name '*.txt'     Find all .txt files under the current directory.",
      },
      { heading: "SEE ALSO", body: "ls(1), grep(1)" },
    ],
    environmentNotes:
      "GNU find defaults PATH to `.`; macOS BSD find requires explicit PATH (e.g., `find .`). Always pass `.` explicitly for portability!",
  },
  ls: {
    name: "ls",
    section: 1,
    summary: "list directory contents",
    synopsis: "ls [OPTION]... [FILE]...",
    sections: [
      { heading: "NAME", body: "ls - list directory contents" },
      { heading: "SYNOPSIS", body: "ls [-l] [-a] [PATH...]" },
      {
        heading: "OPTIONS",
        body: [
          "-a                      Do not ignore entries starting with `.` (show hidden files).",
          "-l                      Use a long listing format showing permissions, owner, and names.",
        ].join("\n"),
      },
      { heading: "SEE ALSO", body: "cd(1), pwd(1), chmod(1)" },
    ],
    environmentNotes: "Supported identically on GNU/Linux and macOS.",
  },
  mkdir: {
    name: "mkdir",
    section: 1,
    summary: "make directories",
    synopsis: "mkdir [-p] DIRECTORY...",
    sections: [
      { heading: "NAME", body: "mkdir - make directories" },
      {
        heading: "OPTIONS",
        body: "-p                      Create parent directories as needed; no error if existing.",
      },
      { heading: "SEE ALSO", body: "rmdir(1), touch(1)" },
    ],
    environmentNotes: "Supported on GNU/Linux and macOS.",
  },
  touch: {
    name: "touch",
    section: 1,
    summary: "create empty files or update timestamps",
    synopsis: "touch FILE...",
    sections: [
      {
        heading: "NAME",
        body: "touch - change file timestamps (or create empty file if missing)",
      },
      { heading: "SEE ALSO", body: "mkdir(1), cat(1)" },
    ],
    environmentNotes: "New files receive default mode 644 (`rw-r--r--`).",
  },
  pwd: {
    name: "pwd",
    section: 1,
    summary: "print name of current/working directory",
    synopsis: "pwd",
    sections: [
      {
        heading: "NAME",
        body: "pwd - print name of current/working directory",
      },
      { heading: "SEE ALSO", body: "cd(1), ls(1)" },
    ],
    environmentNotes: "Available as both shell built-in and `/bin/pwd`.",
  },
  cd: {
    name: "cd",
    section: 1,
    summary: "change the shell working directory (shell built-in)",
    synopsis: "cd [DIR]",
    sections: [
      {
        heading: "NAME",
        body: "cd - change the shell working directory (shell built-in)",
      },
      {
        heading: "DESCRIPTION",
        body: "Changes the current working directory of the shell process (`..` moves up one level, `/` moves to root, `~` moves home). Note: `cd` is a shell built-in, not an external binary—use `help cd` in bash.",
      },
      { heading: "SEE ALSO", body: "pwd(1), ls(1)" },
    ],
    environmentNotes: "Shell built-in in bash and zsh (`cd` does not support `--help` on POSIX shells).",
  },
  echo: {
    name: "echo",
    section: 1,
    summary: "display a line of text",
    synopsis: "echo [STRING]...",
    sections: [
      { heading: "NAME", body: "echo - display a line of text" },
      {
        heading: "EXAMPLES",
        body: "echo \"Ready\" > status.txt        Write 'Ready' into status.txt.",
      },
      { heading: "SEE ALSO", body: "cat(1)" },
    ],
    environmentNotes: "Built-in in bash/zsh; wrap strings with spaces in quotes.",
  },
  man: {
    name: "man",
    section: 1,
    summary: "an interface to the system reference manuals",
    synopsis: "man [SECTION] COMMAND | man -k KEYWORD",
    sections: [
      {
        heading: "NAME",
        body: "man - an interface to the system reference manuals",
      },
      {
        heading: "OPTIONS",
        body: [
          "-k KEYWORD              Search short descriptions for KEYWORD (same as apropos).",
          "SECTION COMMAND         Open a specific manual section (e.g. `man 1 chmod`).",
        ].join("\n"),
      },
      { heading: "SEE ALSO", body: "whatis(1), apropos(1)" },
    ],
    environmentNotes: "Use `Space` forward, `b` back, `/word` search, `n`/`N` next/prev, `q` quit.",
  },
  which: {
    name: "which",
    section: 1,
    summary: "locate a command in $PATH",
    synopsis: "which COMMAND...",
    sections: [
      {
        heading: "NAME",
        body: "which - locate a command executable in $PATH",
      },
      { heading: "SEE ALSO", body: "man(1), find(1)" },
    ],
    environmentNotes: "Shows which directory in `$PATH` provides the command.",
  },
  gzip: {
    name: "gzip",
    section: 1,
    summary: "compress or expand files",
    synopsis: "gzip [-dk] [FILE...]",
    sections: [
      {
        heading: "NAME",
        body: "gzip - compress or expand files",
      },
      {
        heading: "DESCRIPTION",
        body: "Compresses each FILE in place, replacing it with FILE.gz. By default the original file is removed unless -k is specified.",
      },
      {
        heading: "OPTIONS",
        body: [
          "-d, --decompress        Decompress .gz files back to their original form.",
          "-k, --keep              Keep (don't delete) input files during compression or decompression.",
        ].join("\n"),
      },
      { heading: "SEE ALSO", body: "cp(1), chmod(1)" },
    ],
    environmentNotes: "The SNAI sandbox supports `gzip file`, `gzip -k file`, and `gzip -d file.gz`.",
  },
};

export const MANUAL_EXERCISES: ManualExercise[] = [
  {
    id: "man-ex-1",
    command: "grep",
    prompt:
      "You need to search a file without distinguishing uppercase and lowercase letters (e.g. matching 'Error', 'ERROR', and 'error'). Consult the `grep` manual and select the right flag.",
    options: ["-v", "-i", "-n", "-c"],
    correctIndex: 1,
    explanation:
      "In `man grep` -> OPTIONS, `-i, --ignore-case` ignores case distinctions in both patterns and input data.",
  },
  {
    id: "man-ex-2",
    command: "grep",
    prompt:
      "Which `grep` option includes the original 1-based line number before each matched line?",
    options: ["-n", "-c", "-r", "-w"],
    correctIndex: 0,
    explanation:
      "`-n, --line-number` prefixes each output line with its 1-based line number from the input file.",
  },
  {
    id: "man-ex-3",
    command: "grep",
    prompt:
      "You want to EXCLUDE lines containing 'debug' and keep original line numbers while ignoring case. Which combined `grep` option string does this?",
    options: ["-inv", "-cnv", "-rnw", "-lin"],
    correctIndex: 0,
    explanation:
      "`-i` (ignore case) + `-n` (line number) + `-v` (invert match) combine cleanly into `-inv`.",
  },
  {
    id: "man-ex-4",
    command: "sort",
    prompt:
      "Which `sort` option sorts lines in descending (reverse) order?",
    options: ["-u", "-n", "-r", "-l"],
    correctIndex: 2,
    explanation:
      "In `man sort` -> OPTIONS, `-r, --reverse` reverses the comparison order.",
  },
  {
    id: "man-ex-5",
    command: "wc",
    prompt:
      "You need ONLY the line count of a file or piped stream. Which `wc` flag should you pass?",
    options: ["-w", "-c", "-l", "-n"],
    correctIndex: 2,
    explanation:
      "In `man wc` -> OPTIONS, `-l, --lines` prints only the newline (line) count.",
  },
];
