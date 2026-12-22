import { q, fill, terminal } from './helpers.js';

export const GITHUB_LESSONS = [
  {
    id: 'gh-b1', trackId: 'github', tier: 'Beginner', minutes: 7, order: 1,
    title: 'What Git and GitHub are for',
    summary: 'Understand snapshots, the three places your files live, and how Git differs from GitHub.',
    read: [
      'You have probably seen folders full of files called `report-final`, `report-final2` and `report-really-final`. Git solves this problem for code. It records snapshots of your whole project, so you can see what changed, when and why, and go back whenever you need to.',
      { h: 'Git is not GitHub', p: 'Git is a program on your computer, and it works without the internet. GitHub is a website that stores a copy of your Git project, so that others can see it, comment on it and work on it with you. Git came first, and other sites offer the same kind of hosting.' },
      { h: 'Three places', p: 'The working folder holds your files as you edit them. The staging area is a waiting room where you put the changes that belong in the next snapshot. The repository holds the finished snapshots, called commits. `git add` moves changes into the waiting room, and `git commit` takes the picture.' },
      { h: 'Why bother with staging?', p: 'You often fix two things at once. Staging lets you save them as two separate commits, each with its own message. Later, that makes it far easier to find or undo just one of them.' },
    ],
    code: `# Tell Git who you are (only once per computer)
git config --global user.name "Mia Chen"
git config --global user.email "mia@example.com"

# New projects start with a branch called main
git config --global init.defaultBranch main

# Check that it worked
git config --global --list`,
    notes: [
      ['--global', 'Applies to every project on this computer.'],
      ['user.email', 'Use the same address as on GitHub, so your commits link to your profile.'],
      ['init.defaultBranch', 'Matches the name GitHub uses for new repositories.'],
    ],
    keyPoints: ['Git records history on your computer. GitHub hosts and shares it.', 'Files move from the working folder to staging, and then into a commit.', 'A commit is a snapshot of the whole project, not only of the changed lines.'],
    mistake: 'Waiting until the project is "good enough" to start using Git. Start on the first day. The messy early history is where it helps you most.',
    exercise: terminal('Set up Git on a new computer.', [
      ['Set your name to Mia', '^git config --global user\\.name ["\']?.+["\']?$', '', 'git config --global user.name "Mia"'],
      ['Set your email address', '^git config --global user\\.email ["\']?\\S+@\\S+["\']?$', '', 'git config --global user.email "mia@example.com"'],
      ['Show all global settings', '^git config (--global (--list|-l)|(--list|-l) --global)$', 'user.name=Mia\nuser.email=mia@example.com', 'git config --global --list'],
    ]),
    questions: [
      q('Which statement is true?', ['Git works without GitHub', 'GitHub works without an internet connection', 'Git and GitHub are the same program'], 'Git runs on your computer. GitHub is one of several places to host a Git project.'),
      q('What is the staging area for?', ['Choosing which changes go into the next commit', 'Testing changes before they go online', 'Keeping old versions of your files'], 'You stage exactly the changes that belong together.'),
      q('What does a commit contain?', ['A snapshot of the project, plus author, date and message', 'Only the lines you changed since the last commit', 'The files you changed, but not who changed them'], 'It also points to its parent commit, and that is how history forms a chain.'),
    ],
  },
  {
    id: 'gh-b2', trackId: 'github', tier: 'Beginner', minutes: 8, order: 2,
    title: 'Your first commits',
    summary: 'Use the daily cycle: status, add, commit, log and diff.',
    read: [
      'You will repeat one short cycle thousands of times: edit, check, stage, commit. `git status` is your guide. Run it whenever you are unsure. It shows what changed, and it usually suggests the next command.',
      { h: 'Look before you commit', p: '`git diff` shows the changes you have not staged. `git diff --staged` shows what will go into the commit. Reading your own diff catches forgotten debug lines and typos before anyone else sees them.' },
      { h: 'Write messages for a reader', p: 'A message says what the commit does: "Fix crash when the cart is empty". Keep the first line under about 50 characters. If you need the word "and", you probably have two commits.' },
      { h: 'Keep some files out', p: 'A file named `.gitignore` lists what Git should skip, such as `node_modules/`, build output and `.env` files with passwords. Create it before your first commit. Ignoring a file has no effect once Git already tracks it.' },
    ],
    code: `mkdir my-site && cd my-site
git init                       # start tracking this folder

echo "node_modules/" > .gitignore
echo "# My site" > README.md

git status                     # what has changed?
git add .gitignore README.md   # put both in staging
git commit -m "Add README and gitignore"

git log --oneline              # short history`,
    notes: [
      ['git init', 'Creates a hidden .git folder. That folder is the repository.'],
      ['git add .gitignore README.md', 'Naming files is safer than `git add .` while you are learning.'],
      ['git log --oneline', 'One line per commit, newest first.'],
    ],
    keyPoints: ['Run `git status` before and after everything until it becomes a habit.', 'Small commits are easier to review and easier to undo.', 'Never commit passwords or API keys. If you do, change the key at once, because it stays in the history.'],
    mistake: 'One giant commit called "changes" at the end of the day. Commit each time something works.',
    exercise: terminal('Start a project and save your first snapshot.', [
      ['Turn this folder into a Git repository', '^git init$', 'Initialized empty Git repository in ~/my-site/.git/', 'git init'],
      ['See what Git notices', '^git status( -s| --short)?$', 'On branch main\nNo commits yet\nUntracked files:\n  README.md', 'git status'],
      ['Stage README.md', '^git add (README\\.md|\\.|-A|--all)$', '', 'git add README.md'],
      ['Commit it with a message', '^git commit -m (".+"|\'.+\')$', '[main (root-commit) 4f2a91c] Add README\n 1 file changed, 1 insertion(+)', 'git commit -m "Add README"'],
      ['Show the history, one line per commit', '^git log --oneline$', '4f2a91c (HEAD -> main) Add README', 'git log --oneline'],
    ]),
    questions: [
      q('You edited a file and ran `git commit -m "Fix"`, but nothing was committed. Why?', ['You did not stage the file with git add', 'The message is too short', 'You are offline'], 'Git commits only what is in the staging area.'),
      q('Which command shows exactly what will go into the next commit?', ['git diff --staged', 'git diff', 'git log --oneline'], 'Plain `git diff` shows only the changes you have not staged.'),
      q('You added `.env` to .gitignore, but Git still tracks it. Why?', ['It was committed before, so you must run git rm --cached .env', '.gitignore only works on GitHub', 'Files that start with a dot cannot be ignored'], 'Ignoring works only for untracked files. Also replace any secrets that were in it.'),
    ],
  },
  {
    id: 'gh-b3', trackId: 'github', tier: 'Beginner', minutes: 8, order: 3,
    title: 'Put your project on GitHub',
    summary: 'Connect to a remote, then push, pull and clone with confidence.',
    read: [
      'A remote is a copy of your repository somewhere else, and by tradition the main one is called `origin`. Pushing sends your commits to it. Pulling brings other people\'s commits to you.',
      { h: 'The first push', p: 'Create an empty repository on GitHub, copy its address and add it as `origin`. The first push uses `-u`, which links your local branch to the one on GitHub. After that, plain `git push` is enough.' },
      { h: 'fetch and pull', p: '`git fetch` downloads new commits but leaves your files alone. `git pull` fetches and then merges them into your branch. Pull before you start work, and you will meet fewer conflicts.' },
      { h: 'Signing in', p: 'GitHub does not accept your account password on the command line. The easiest way is the GitHub CLI: run `gh auth login` and follow the steps in your browser. SSH keys also work well.' },
    ],
    code: `# Connect an existing project to an empty GitHub repository
git remote add origin https://github.com/mia/my-site.git
git push -u origin main

# Later: get the latest work, then send yours
git pull
git push

# On another computer: download the whole project
git clone https://github.com/mia/my-site.git`,
    notes: [
      ['remote add origin', 'Saves the address under the short name origin.'],
      ['-u origin main', 'Links the branches, so later you can type just git push.'],
      ['git clone', 'Downloads the files and the full history, and sets origin for you.'],
    ],
    keyPoints: ['Commits stay on your computer until you push.', 'Pull before you start, and push when you finish something.', 'A README that explains what the project does is the first thing visitors see.'],
    mistake: 'Fixing a rejected push with `--force`. The rejection means that GitHub has commits you do not have. Run `git pull` first, or you will delete them.',
    exercise: terminal('Publish a finished project.', [
      ['Add a remote named origin that points to https://github.com/mia/my-site.git', '^git remote add origin https://github\\.com/mia/my-site(\\.git)?$', '', 'git remote add origin https://github.com/mia/my-site.git'],
      ['Push main and link it to origin', '^git push (-u|--set-upstream) origin main$', "To https://github.com/mia/my-site.git\n * [new branch]      main -> main\nbranch 'main' set up to track 'origin/main'.", 'git push -u origin main'],
      ['A teammate made changes. Bring them in', '^git pull( origin main)?$', 'Updating 4f2a91c..8bd03e1\nFast-forward\n index.html | 12 ++++++++++++', 'git pull'],
    ]),
    questions: [
      q('What is `origin`?', ['The usual name for the main remote', 'The first commit', 'The branch everyone works on'], 'It is a nickname for an address. You could choose another name.'),
      q('Your push is rejected because the remote contains work you do not have. What do you do?', ['git pull, then push again', 'git push --force', 'Delete the repository and start again'], 'Bring in the missing commits first. Forcing would throw them away.'),
      q('What is the difference between fetch and pull?', ['pull also merges the new commits into your branch', 'fetch is the newer version of pull', 'fetch uploads your commits'], '`git fetch` is always safe, because it does not change your files.'),
    ],
  },
  {
    id: 'gh-i1', trackId: 'github', tier: 'Intermediate', minutes: 9, order: 6,
    title: 'Solving merge conflicts',
    summary: 'Stay calm, read the markers, decide what the code should say and carry on.',
    read: [
      'Git merges most changes by itself. A conflict happens when two branches changed the same lines, and Git cannot know which version you want. It is a question, not an error, and nothing is lost.',
      { h: 'Reading the markers', p: 'Git writes both versions into the file. Between `<<<<<<<` and `=======` is the version on your current branch. Between `=======` and `>>>>>>>` is the version you are merging in. Your job is to turn this into the code you want and delete all three marker lines.' },
      { h: 'Finish the merge', p: 'Edit the file, run the app or the tests, then `git add` the file and `git commit`. If you get lost, `git merge --abort` takes you back to the moment before the merge.' },
      { h: 'Fewer conflicts', p: 'Short-lived branches, small pull requests and frequent pulls from `main` prevent most conflicts. So does agreeing on one automatic formatter for the whole team.' },
    ],
    code: `git switch feat/header
git merge main
# CONFLICT (content): Merge conflict in src/Header.jsx

# The file now contains:
# <<<<<<< HEAD
#   <h1>Welcome back</h1>
# =======
#   <h1>Hello, {user.name}</h1>
# >>>>>>> main

# Edit it to the version you want, then:
git add src/Header.jsx
git commit        # finishes the merge`,
    notes: [
      ['<<<<<<< HEAD', 'Your current branch, feat/header.'],
      ['>>>>>>> main', 'The branch that is being merged in.'],
      ['git commit', 'Git already prepared a merge message for you.'],
    ],
    keyPoints: ['Understand both changes before you choose. The answer is often a mix of the two.', 'Search the project for `<<<<` before you commit.', '`git merge --abort` is your way out.'],
    mistake: 'Always clicking "Accept mine". You may delete a bug fix that a teammate added yesterday, and Git will not warn you.',
    exercise: terminal('Merge main into your branch and solve a conflict in app.js.', [
      ['Merge main into your current branch', '^git merge main$', 'Auto-merging app.js\nCONFLICT (content): Merge conflict in app.js\nAutomatic merge failed; fix conflicts and then commit the result.', 'git merge main'],
      ['See which files have conflicts', '^git status$', 'You have unmerged paths.\n  both modified:   app.js\n\n(You open app.js, choose the right code and remove the markers.)', 'git status'],
      ['Mark app.js as solved', '^git add (app\\.js|\\.)$', '', 'git add app.js'],
      ['Finish the merge', '^git (commit( -m (".+"|\'.+\')| --no-edit)?|merge --continue)$', "[feat/header 91be3d0] Merge branch 'main' into feat/header", 'git commit'],
    ]),
    questions: [
      q('What causes a merge conflict?', ['Both branches changed the same lines', 'Two people have the same user name', 'The branches have different names'], 'Changes in different places are merged automatically.'),
      q('You are in the middle of a confusing merge and want to go back. What do you run?', ['git merge --abort', 'git init', 'git push --force'], 'It restores the state before the merge began.'),
      q('What comes between `<<<<<<< HEAD` and `=======`?', ['The version on your current branch', 'The version from the other branch', 'The version before both changes'], 'HEAD is the commit you have checked out.'),
    ],
  },
  {
    id: 'gh-i2', trackId: 'github', tier: 'Intermediate', minutes: 8, order: 7,
    title: 'Issues, reviews and open source',
    summary: 'Work with other people: plan in issues, give useful reviews and contribute to a project you do not own.',
    read: [
      'Code is only part of the work. Teams use issues to record bugs and ideas, and pull requests to discuss changes. These conversations are also what employers read when they look at your GitHub profile.',
      { h: 'Write issues people can act on', p: 'A good bug report says what you did, what you expected and what happened instead, along with your version and any error text. Write `Closes #42` in a pull request, and GitHub closes the issue when it is merged into the default branch.' },
      { h: 'Review kindly and precisely', p: 'Comment on the code, not on the person. Say why, offer an alternative, and make clear what must change and what is only a suggestion. When you receive a review, answer each comment, even if only with "Done".' },
      { h: 'Contributing to open source', p: 'You cannot push to a project you do not own. Fork it to get your own copy on GitHub, clone your fork, make a branch and open a pull request back to the original. Read `CONTRIBUTING.md` first, and look for issues labelled "good first issue".' },
    ],
    code: `# Fork the project and download your copy (GitHub CLI)
gh repo fork octo-org/weather-app --clone
cd weather-app

git switch -c fix/celsius-label
# ...edit, then:
git add src/Label.jsx
git commit -m "Fix missing Celsius label"
git push -u origin fix/celsius-label

# Open a pull request to the original project
gh pr create --title "Fix missing Celsius label" --body "Closes #42"

# Later, bring in new work from the original
git fetch upstream
git merge upstream/main`,
    notes: [
      ['gh repo fork', 'Creates your copy and sets the original as a remote named upstream.'],
      ['Closes #42', 'Links the pull request to the issue and closes it after the merge.'],
      ['upstream/main', 'The original project. origin is your fork.'],
    ],
    keyPoints: ['`origin` is your fork and `upstream` is the original.', 'A pull request description explains why. The diff already shows what.', 'Small pull requests are reviewed sooner and merged more often.'],
    mistake: 'Opening a large pull request without asking first. Comment on the issue and agree on the approach before you spend a weekend on it.',
    exercise: fill('Contribute a fix to a project you do not own.', `# Get your own copy on GitHub and download it
gh repo ⟦fork⟧ octo-org/weather-app --clone

# Work on a new branch
git ⟦switch⟧ -c fix/typo

# Send the branch to your fork
git push -u ⟦origin⟧ fix/typo

# Ask the owners to take the change, and close issue 7
gh ⟦pr⟧ create --title "Fix typo" --body "⟦Closes¦closes¦Close¦close¦Fixes¦fixes¦Fix¦fix¦Resolves¦resolves¦Resolve¦resolve⟧ #7"

# Later, get new work from the original project
git fetch ⟦upstream⟧`, 'Your fork and the original project have two different remote names.'),
    questions: [
      q('Why do you fork a project before contributing?', ['You do not have permission to push to the original', 'Forks run faster', 'Git requires it for every branch'], 'Your fork is a copy you own, so you can push to it freely.'),
      q('What does "Closes #15" in a pull request description do?', ['Closes issue 15 when it is merged into the default branch', 'Closes issue 15 as soon as the pull request is opened', 'Stops other people from working on issue 15'], '"Fixes" and "Resolves" work as well.'),
      q('Which review comment is most helpful?', ['"This fails for an empty list. Could we return early when there are no items?"', '"This is wrong. Please look at the whole file again and fix it before Friday."', '"I would never do it like this, but it is your code, so do what you want."'], 'It names the problem, gives a case and offers a way forward.'),
    ],
  },
];
