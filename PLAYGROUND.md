# Playground editor

Start the extracted folder with Node 24 and `node preview.mjs`. Use the exact URL printed in the terminal. Choose Playground and a question from Command Discovery, CLI labs, or Challenges. Each opens in its own tab. Use the desktop expand icon for browser fullscreen. On smaller screens switch between Task and Workspace.

## First session

1. Choose Practice, then open The lab inventory under Command Discovery.
2. Type `man wc` or `help wc` and press Run. Press / inside Output to search and q to close. Replace the lookup with your script. Run displays standalone reference lines in Output and omits those lines from grading.
3. Run `wc -l inventory.txt`. Compare the filename in the result with the number alone in the question. Input lets you change a file or provide standard input. For tasks with an empty starting directory, Input describes the starting state.
4. Try a misspelled command. Error shows the diagnostic. A wrong answer can have no execution errors, so look at Test Cases too. Drag the separator to resize either panel.
5. Run starts fresh. It checks the visible example where applicable. Submit ignores custom data and checks the official task. Discovery uses three datasets, CLI labs use three seeds, and coding challenges check the supplied workspace.

## Limits

Learning offers hints. Practice unlocks a hint after a trial. Exam uses the current tab, has no hints and grades at the deadline while open. Keep the tab open. This is timed practice, not a proctored exam.

## Execution

Run defaults to Alpine Linux x86 inside a browser worker. The kernel, guest filesystem, BIOS and emulator load locally from the same site on first use, approximately 22 MB. Each run restores a clean machine with 128 MiB guest RAM. The emulator, snapshot and editor require additional browser memory. Your script runs as student. Test with uname -sr, whoami, bash --version and git --version. No host folder or external network is attached. Git exercises redirect the included classroom remotes to a local bare repository. No changes reach GitHub. The guest has Bash and standard command-line tools, without a desktop, general internet access or persistent terminal. Standalone manual lookups open the searchable course documentation.

Use Stop to discard a running machine. The guest limits script time to 9 seconds, and the browser stops a stalled job after 60 seconds including startup. Each output channel displays up to 24 KiB. A new question tab boots its own machine. On devices with little memory, close unused tabs or switch the environment to Course.

Submit first checks official fixtures with the course grader. In Linux mode, an incomplete Discovery score triggers a Linux recheck when the required tool names appear in the script. This repeats the sample, checks the contribution of each required tool and verifies two unseen inputs. Only a full pass overrides the course result. CLI and coding submissions still use course checks. Practice history stores up to five drafts per question in this browser. Exam scripts are excluded from this history.

To run the browser checks from this folder, install Python Playwright, set CHROMIUM_PATH to a compatible Chromium executable, and run python3 tests/editor.py and python3 tests/all_editors.py. Each starts a temporary local server. The first checks Run, Output, errors, input, exam submission, and mobile layout. The second submits the included solutions for all 75 questions using a fresh guest browser.

Run python3 tests/linux.py with CHROMIUM_PATH set for a real Linux browser smoke test. Run node tests/real-linux.mjs to exercise the Discovery reference solutions in Linux.
