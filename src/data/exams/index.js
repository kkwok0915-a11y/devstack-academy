import { GITHUB_EXAM } from './github.js';
import { REACT_EXAM } from './react.js';
import { NEXTJS_EXAM } from './nextjs.js';
import { SWIFT_EXAM } from './swift.js';
import { SWIFTUI_EXAM } from './swiftui.js';
import { NODEJS_EXAM } from './nodejs.js';
import { SPRINGBOOT_EXAM } from './springboot.js';
import { MOBILE_EXAM } from './mobile.js';
import { SENIOR_EXAM } from './senior.js';

// Questions with code, for exams only: lesson id -> list. Add new ones at the end of a list,
// because the daily review remembers a question by its place.
export const EXAM_QUESTIONS = {
  ...GITHUB_EXAM,
  ...REACT_EXAM,
  ...NEXTJS_EXAM,
  ...SWIFT_EXAM,
  ...SWIFTUI_EXAM,
  ...NODEJS_EXAM,
  ...SPRINGBOOT_EXAM,
  ...MOBILE_EXAM,
  ...SENIOR_EXAM,
};
