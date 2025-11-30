/**
 * List of HTML tags that we want to ignore when finding the top level readable elements
 * These elements should not be chosen while rendering the hover player
 */
const IGNORE_LIST = [
  "H1",
  "H2",
  "H3",
  "H4",
  "H5",
  "H6",
  "BUTTON",
  "LABEL",
  "SPAN",
  "IMG",
  "PRE",
  "SCRIPT",
];

/**
 *  **TBD:**
 *  Implement a function that returns all the top level readable elements on the page, keeping in mind the ignore list.
 *  Start Parsing inside the body element of the HTMLPage.
 *  A top level readable element is defined as follows:
 *      1. The text node contained in the element should not be empty
 *      2. The element should not be in the ignore list (also referred as the block list)
 *      3. The element should not be a child of another element that has only one child.
 *            For example: <div><blockquote>Some text here</blockquote></div>. div is the top level readable element and not blockquote
 *      4. A top level readable element should not contain another top level readable element.
 *            For example: Consider the following HTML document:
 *            <body>
 *              <div id="root"></div>
 *              <div id="content-1">
 *                <article>
 *                  <header>
 *                    <h1 id="title">An Interesting HTML Document</h1>
 *                    <span>
 *                      <address id="test">John Doe</address>
 *                    </span>
 *                  </header>
 *                  <section></section>
 *                </article>
 *              </div>
 *            </body>;
 *            In this case, #content-1 should not be considered as a top level readable element.
 */

function hasText(el: HTMLElement): boolean {
  return el.textContent?.trim().length !== 0;
}

function isInIgnoreList(el: HTMLElement): boolean {
  return IGNORE_LIST.includes(el.tagName);
}

function getReadableDescendants(el: HTMLElement): HTMLElement[] {
  const list: HTMLElement[] = [];
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_ELEMENT);

  let node = walker.nextNode() as HTMLElement | null;

  while (node) {
    if (node !== el && !isInIgnoreList(node) && hasText(node)) {
      list.push(node);
    }

    node = walker.nextNode() as HTMLElement | null;
  }

  return list;
}

function isInsideSingleChildWrapper(el: HTMLElement): boolean {
  let current = el.parentElement;
  while (current && current.tagName !== "BODY") {
    const elementChildren = Array.from(current.children).filter(
      (c) => c instanceof HTMLElement,
    );
    if (elementChildren.length === 1) return true;
    current = current.parentElement;
  }
  return false;
}

export function getTopLevelReadableElementsOnPage(): HTMLElement[] {
  const body = document.body;
  if (!body) return [];

  let candidates = Array.from(body.querySelectorAll("*")).filter(
    (el) =>
      el instanceof HTMLElement &&
      !isInIgnoreList(el) &&
      hasText(el) &&
      !isInsideSingleChildWrapper(el),
  ) as HTMLElement[];

  const finalSet = new Set<HTMLElement>();

  for (const candidate of candidates) {
    const readableDesc = getReadableDescendants(candidate);

    if (readableDesc.length === 1 && readableDesc[0].tagName === "P") {
      let current: HTMLElement | null = candidate;
      let lastValid: HTMLElement = candidate;

      while (current && current.tagName !== "BODY") {
        const desc = getReadableDescendants(current);

        if (desc.length === 1 && desc[0].tagName === "P") {
          lastValid = current;
          current = current.parentElement;
        } else {
          break;
        }
      }

      finalSet.add(lastValid);
    } else {
      finalSet.add(candidate);
    }
  }

  const result = Array.from(finalSet).filter(
    (el) =>
      !Array.from(finalSet).some((other) => other !== el && el.contains(other)),
  );

  return result;
}
