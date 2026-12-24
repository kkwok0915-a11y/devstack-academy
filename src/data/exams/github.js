import { code, line, pick, typed } from './kinds.js';

export const GITHUB_EXAM = {
  'gh-b1': [
    pick('What goes into the next commit?', code`
$ git status --short
M  app.js
 M style.css
?? notes.txt`,
      ['Only app.js', 'Only style.css', 'app.js and style.css', 'All three files'],
      'The first column is the staging area, and only app.js has its M there. The change in style.css is not staged, and Git does not know notes.txt yet.'),
    typed('What does a.txt contain inside the new commit?', code`
$ echo "one" > a.txt
$ git add a.txt
$ echo "two" > a.txt
$ git commit -m "Add a"`,
      'one',
      '`git add` copies the file as it is at that moment. The later change stays in the working folder, until you add it again.'),
  ],
  'gh-b2': [
    pick('The file .env holds a password. Is the password safe now?', code`
$ git add .env app.js
$ git commit -m "Add login"
$ git rm --cached .env
$ git commit -m "Remove .env"
$ git push`,
      ['No, the first commit still contains it', 'No, .env is still in the newest version', 'Yes, --cached cleans all commits', 'Yes, only the last commit is pushed'],
      'A new commit does not change old ones, and a push sends all of them. Change the password at once.'),
  ],
  'gh-b3': [
    pick('What is the right next step?', code`
$ git push
 ! [rejected]        main -> main (fetch first)`,
      ['git pull, then git push', 'git push --force', 'git reset --hard, then git push', 'git commit --amend, then git push'],
      'GitHub has commits that you do not have. Get them first. With `--force`, you would delete the work of somebody else.'),
  ],
  'gh-1': [
    line('The timer should reach main only through a pull request. Which command comes too early?', code`
git switch main
git pull
git commit -am "Add timer" «
git switch -c feat/timer
git push -u origin feat/timer`,
      'The commit lands on the local main. Create the branch first, and commit there.'),
    pick('Which commits belong to feat/timer?', code`
$ git log --oneline --graph --all
* 9c1e (feat/timer) Add timer
| * 4b7a (HEAD -> main) Fix login
|/
* 1d02 Start`,
      ['9c1e and 1d02', '9c1e only', '4b7a and 1d02', '9c1e, 4b7a and 1d02'],
      'A branch contains its newest commit and everything below it. The fix 4b7a is only on main.'),
  ],
  'gh-2': [
    pick('What is true after the last command?', code`
$ git log --oneline
c3 Change the price to 12
b2 Change the price to 10
a1 Set the price to 8
$ git revert --no-edit c3`,
      ['The price is 10, with 4 commits', 'The price is 10, with 2 commits', 'The price is 8, with 4 commits', 'The price is 12, with 3 commits'],
      '`git revert` adds a new commit that undoes c3. Nothing disappears from the history.'),
    pick('What did the last command throw away?', code`
$ git status --short
 M cart.js
$ git reset --hard HEAD~1`,
      ['The last commit and the change in cart.js', 'Only the last commit, and nothing else', 'Only the change that was made in cart.js', 'Nothing, both are in the staging area now'],
      '`--hard` moves the branch back by one commit, and it also overwrites your files.'),
  ],
  'gh-i1': [
    pick('You merge feat/currency into main. The price on main is right, and the currency is needed. What stays?', code`
<<<<<<< HEAD
const price = 12;
=======
const price = 10;
const currency = 'EUR';
>>>>>>> feat/currency`,
      ["const price = 12; const currency = 'EUR';", "const price = 10; const currency = 'EUR';", 'const price = 12;', 'All three lines, without the markers'],
      'The part above `=======` is main, and the part below is the branch. The right answer is often a mix. All three lines together would declare price twice.'),
    pick('What does the file cart.js contain now?', code`
$ git merge feat/cart
CONFLICT (content): Merge conflict in cart.js
$ git add cart.js
$ git commit --no-edit`,
      ['Both versions, with the markers', 'Only the version of feat/cart', 'Only the version before the merge', 'Both versions, joined by Git'],
      'Nobody has solved the conflict. `git add` tells Git "this is solved", and Git believes it. So `<<<<<<<` is now in the history.'),
  ],
  'gh-i2': [
    pick("Mia's fork is behind the original. Which commands bring it up to date?", code`
$ git remote -v
origin    https://github.com/mia/app.git
upstream  https://github.com/acme/app.git`,
      ['git pull upstream main, git push origin main', 'git pull origin main, git push upstream main', 'git pull upstream main, git push upstream main', 'git fetch origin, git push origin main'],
      'Get the news from the original, which is upstream, and send them to your fork, which is origin.'),
  ],
  'gh-3': [
    typed('How many of these commits are left after the rebase?', code`
pick   a1 Add cart
squash b2 Fix a typo
pick   c3 Add checkout
drop   d4 Print debug output`,
      ['2', 'two'],
      '`squash` puts b2 into a1, and `drop` removes d4. The new versions of a1 and c3 are left.'),
    pick('Only you work on this branch. Why is the push refused, and what helps?', code`
$ git rebase main
Successfully rebased and updated refs/heads/feat/cart.
$ git push
 ! [rejected] feat/cart -> feat/cart (non-fast-forward)`,
      ['The commits are new. Use --force-with-lease', 'main has changed. Use git pull, then push', 'The rebase failed. Use git rebase --abort', 'The branch is protected. Use another one'],
      'A rebase makes new commits with new ids, so your branch no longer fits to the one on GitHub. A `git pull` would bring the old commits back a second time.'),
  ],
  'gh-4': [
    line('This job fails. Which line runs too early?', code`
name: CI
on: pull_request
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - run: npm ci «
      - uses: actions/checkout@v7
      - run: npm test`,
      'A job starts with an empty folder. Without the checkout, there is no package-lock.json for `npm ci`.', { lang: 'yaml' }),
    pick('You push to the branch feat/cart. There is no pull request yet. What happens?', code`
on:
  push:
    branches: [main]
  pull_request:`,
      ['Nothing runs', 'The workflow runs once', 'The workflow runs twice', 'It waits for an approval'],
      '`push` is limited to main, and `pull_request` needs an open pull request.', 'yaml'),
    pick('Two tests fail. What does the pull request show?', code`
steps:
  - uses: actions/checkout@v7
  - run: npm ci
  - run: npm test || true`,
      ['A green check', 'A red check', 'A yellow warning', 'No check at all'],
      '`|| true` runs when the tests fail, and it always succeeds. So the step never fails, and the check is worthless.', 'yaml'),
  ],
  'gh-5': [
    line('`git bisect run ./check.sh` says that every commit is good. Which line is the reason?', code`
#!/bin/bash
npm ci
npm test
exit 0 «`,
      'Git looks at the exit code of the script. `exit 0` always means "good", so the result of the tests gets lost.'),
    typed('Bisect is running. Which commit does Git check next?', code`
f6 Update the docs     (bad)
e5 Faster search
d4 New search          (bad)
c3 Rename files
b2 Add a filter        (good)
a1 Start               (good)`,
      ['c3', 'c3 Rename files'],
      'The mistake came after b2 and not later than d4. Only c3 is still open between them.'),
    pick('How many commits did you put into this search, about?', code`
$ git bisect start
$ git bisect bad HEAD
$ git bisect good v1.0
Bisecting: 63 revisions left to test after this (roughly 6 steps)`,
      ['127', '63', '12', '6'],
      'Git has jumped into the middle. 63 commits are left in either half, so there were about 127. Each step cuts the rest in half.'),
  ],
  'gh-6': [
    pick('Who has to review a change in docs/setup.md?', code`
# .github/CODEOWNERS
*         @acme/platform
/docs/    @acme/writers
*.md      @acme/editors`,
      ['Only the editors', 'Only the writers', 'The writers and the editors', 'All three teams'],
      'The last line that fits wins, and only this one. `*.md` fits, and it stands below `/docs/`.'),
    line('Nobody ever asks the payments team for a review. Which line is the reason?', code`
# .github/CODEOWNERS
/payments/    @acme/payments
/docs/        @acme/writers
*.sql         @acme/database
*             @acme/platform «`,
      'The last line that fits wins, and `*` fits every file. It belongs to the top.'),
    pick('Tom approves the pull request. Then Mia pushes a fix for a typo, and "test" is green. Can she merge?', code`
Ruleset for main
  Require a pull request before merging: 1 approval
  Dismiss stale approvals when new commits are pushed
  Require status checks to pass: test`,
      ['No, she needs a new approval', 'No, "test" has to pass twice', 'Yes, one approval is enough', 'Yes, a typo needs no approval'],
      'The second rule removes the approval when something new arrives. Git does not know whether a change is small.', 'text'),
  ],
  'gh-7': [
    typed('How many jobs does this start?', code`
strategy:
  matrix:
    os: [ubuntu-latest, macos-latest]
    node: [22, 24, 26]
    exclude:
      - os: macos-latest
        node: 22`,
      ['5', 'five'],
      'Two systems times three versions are six jobs, and one of them is left out.', 'yaml'),
    pick('The job for Node.js 22 fails after one minute. What happens to the other two?', code`
strategy:
  matrix:
    node: [22, 24, 26]
steps:
  - uses: actions/checkout@v7
  - run: npm ci && npm test`,
      ['GitHub cancels them', 'They run to the end', 'They start once more', 'They wait for a retry'],
      '`fail-fast` is on by default. Set it to false if you want to see the result of every version.', 'yaml'),
    line('Another team changes the shared workflow, and your deployment breaks within the hour. Which line makes that possible?', code`
jobs:
  deploy:
    uses: acme/workflows/.github/workflows/deploy.yml@main «
    with:
      environment: production
    secrets: inherit`,
      '`@main` always takes the newest version. With a tag such as `@v2`, you decide when to update.', { lang: 'yaml' }),
  ],
  'gh-8': [
    pick('The last step cannot get a token from GitHub. What is missing?', code`
permissions:
  contents: read
steps:
  - uses: actions/checkout@v7
  - uses: aws-actions/configure-aws-credentials@v5
    with:
      role-to-assume: arn:aws:iam::123456789012:role/deploy
      aws-region: eu-central-1`,
      ['The permission id-token: write', 'The permission contents: write', 'A secret with the AWS key', 'The line secrets: inherit'],
      'As soon as you write `permissions`, everything that is not listed is closed. The token for signing in needs `id-token: write`.', 'yaml'),
    pick('Who can use this role?', code`
"Condition": {
  "StringLike": {
    "token.actions.githubusercontent.com:sub": "repo:acme/*"
  }
}`,
      ['Every repository and branch of acme', 'Only the main branches of acme', 'Every repository on GitHub', 'Only the admins of acme'],
      'The star also covers all branches and pull requests. Name one repository and one branch, such as `repo:acme/shop:ref:refs/heads/main`.', 'json'),
    pick('A workflow for a pull request asks for this role. What happens?', code`
"Condition": {
  "StringEquals": {
    "token.actions.githubusercontent.com:sub":
      "repo:acme/shop:ref:refs/heads/main"
  }
}`,
      ['The role is refused', 'The role is given, but read-only', 'The role is given for main', 'An admin has to approve it'],
      'In a pull request, the token says `repo:acme/shop:pull_request`. That is a different text, so the cloud says no.', 'json'),
  ],
};
