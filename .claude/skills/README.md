# Project skills for Claude Code sessions

- Every folder that is a symlink points to a marketing skill in `../../skills/`.
  A new skill added to `skills/` needs its own symlink here:
  `ln -s ../../skills/<name> .claude/skills/<name>`
- `founder-*` are copied from https://github.com/Jakeschincariol/founder-skill
  (MIT, see `FOUNDER-LICENSE`). Their Python tools need Python 3.8+.
