import { q, fill } from './helpers.js';

// HTML and CSS basics. They open the React track, so that nobody needs to know the web first.
export const WEB_LESSONS = [
  {
    id: 'rx-h1', trackId: 'react', tier: 'Beginner', minutes: 8, lang: 'html',
    title: 'HTML: the parts of a page',
    summary: 'Learn the elements that every website is built from, and pick the right one for each job.',
    read: [
      'Websites are made with three languages. HTML says what is on the page, CSS says how it looks, and JavaScript says what it does. React writes HTML for you, so it helps to know what it is writing.',
      { h: 'Elements and tags', p: 'You mark up text with tags. `<h1>Hello</h1>` is one element: an opening tag, some content and a closing tag. Elements go inside each other, like boxes inside boxes. A few have no content and need no closing tag, such as `<img>`.' },
      { h: 'Attributes', p: 'Extra details go into the opening tag. `<a href="/about">About</a>` is a link to another page. `<img src="cat.jpg" alt="A sleeping cat">` shows a picture, and the `alt` text is read aloud to people who cannot see it.' },
      { h: 'Choose by meaning', p: 'Use `<button>` for actions, `<a>` for links, `<h1>` to `<h3>` for headings, `<ul>` with `<li>` for lists, and `<label>` with `<input>` for forms. A clickable `<div>` may look like a button, but people who use a keyboard or a screen reader cannot press it.' },
    ],
    code: `<main>
  <h1>Green tea</h1>
  <p>Fresh from the hills. <strong>Only $4.50.</strong></p>

  <ul>
    <li>Grown without chemicals</li>
    <li>Ready in three minutes</li>
  </ul>

  <label>
    Your email
    <input type="email" placeholder="mia@example.com">
  </label>
  <button>Tell me when it is back</button>
</main>`,
    runnable: true,
    notes: [
      ['<main>', 'Wraps the main content. Use it once per page.'],
      ['<strong>', 'Marks important text. Browsers show it in bold.'],
      ['<ul>', 'A list without numbers. Each item is an li.'],
      ['<label>', 'Connects the text to the input. Clicking the text selects the field.'],
    ],
    keyPoints: ['HTML describes meaning, not looks.', 'Use one `<h1>` per page, then go down in order without skipping a level.', 'Every input needs a label, and every picture needs `alt` text.'],
    mistake: 'Choosing a heading because of its size. Choose it for its place in the page, and change the size with CSS.',
    exercise: fill('Build a small card for a course.', `<section>
  <⟦h2⟧>Swift</h2>
  <⟦p⟧>Learn the language behind iPhone apps.</p>
  <img ⟦src⟧="swift.jpg" ⟦alt⟧="A phone that shows Swift code">
  <⟦a⟧ ⟦href⟧="/swift">Start the course</a>
</section>`, 'Each closing tag tells you its opening tag. A picture needs a source and a description, and a link needs an address.'),
    questions: [
      q('Which element should you use for something that saves a form?', ['<button>', '<a>', '<div>'], 'Buttons do things, and links go places. A div has no meaning of its own.'),
      q('What is `alt` text for?', ['It describes a picture for people who cannot see it', 'It shows a second picture when you point at the first', 'It makes the picture load faster on slow connections'], 'It also appears when the picture fails to load.'),
      q('What is wrong with `<p>Hello <strong>world</p></strong>`?', ['The tags are closed in the wrong order', 'strong is not allowed inside a paragraph', 'The text needs quotation marks'], 'Close the inner element first: `</strong></p>`.'),
    ],
  },
  {
    id: 'rx-h2', trackId: 'react', tier: 'Beginner', minutes: 10, lang: 'html',
    title: 'CSS: colour, space and layout',
    summary: 'Style a page with rules, understand the box model and line things up with flexbox.',
    read: [
      'CSS controls how HTML looks. A rule starts with a selector, which picks elements, followed by declarations, which change them. `button { color: white; }` makes the text of every button white.',
      { h: 'Classes', p: 'Give elements a class when you want to style only some of them: write `<p class="price">` in the HTML and `.price { ... }` in the CSS. The dot means "class". When two rules disagree, the more specific one wins. If they are equal, the later one wins.' },
      { h: 'Every element is a box', p: '`padding` is the space inside the border, and `margin` is the space outside it. Many questions about mysterious gaps end here. Set `box-sizing: border-box`, so that the width you write includes the padding.' },
      { h: 'Flexbox and grid', p: '`display: flex` puts children in a row, and `gap` adds space between them. `justify-content` spreads them along the row, and `align-items` lines them up across it. Use `display: grid` when you need rows and columns at the same time.' },
      { h: 'Small screens first', p: 'Many visitors use a phone. Write the narrow layout first. Then add more columns for wide screens inside `@media (min-width: 700px) { ... }`.' },
    ],
    code: `<style>
  * { box-sizing: border-box; }

  .card {
    max-width: 320px;
    padding: 20px;
    border: 2px solid #0b6e99;
    border-radius: 12px;
    font-family: sans-serif;
  }

  .row {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .buy {
    padding: 10px 16px;
    border: 0;
    border-radius: 8px;
    background: #0b6e99;
    color: white;
  }
</style>

<div class="card">
  <h2>Green tea</h2>
  <p>Fresh from the hills.</p>
  <div class="row">
    <strong>$4.50</strong>
    <button class="buy">Add to cart</button>
  </div>
</div>`,
    runnable: true,
    notes: [
      ['.card {', 'The dot selects every element with class="card".'],
      ['padding: 20px', 'Space between the border and the content.'],
      ['display: flex', 'Puts the price and the button next to each other.'],
      ['justify-content: space-between', 'Pushes them to opposite ends of the row.'],
    ],
    keyPoints: ['Padding is inside the border, and margin is outside.', 'Use `gap` for the space between items instead of a margin on each one.', 'Right-click any part of a page and choose Inspect to see which rules apply.'],
    mistake: 'Adding larger and larger margins until it looks right. The layout falls apart on the next screen size. Use flexbox or grid, and let the browser do the sums.',
    exercise: fill('Place a logo and a menu at opposite ends of a header.', `.header {
  display: ⟦flex⟧;
  justify-content: ⟦space-between⟧;
  align-items: ⟦center⟧;
  ⟦padding⟧: 16px;       /* space inside the header */
}

⟦.⟧menu {               /* elements with class="menu" */
  color: #0b6e99;
}

@media (⟦min-width⟧: 700px) {   /* wide screens only */
  .header { padding: 24px; }
}`, 'The comments describe what each line should do. A class selector starts with a single character.', 'css'),
    questions: [
      q('Which property adds space inside the border of a box?', ['padding', 'margin', 'gap'], 'Padding is inside, margin is outside, and gap goes between the children of a flex or grid container.'),
      q('How do you select every element with class="note"?', ['.note', '#note', 'note'], 'A dot selects a class, and a hash selects an id. A bare name selects a tag.'),
      q('Items in a flex row need 12px between them. What is the simplest way?', ['Set gap: 12px on the row', 'Set margin-left: 12px on every item', 'Add empty elements between the items'], '`gap` adds space only between items and never at the edges.'),
    ],
  },
];
