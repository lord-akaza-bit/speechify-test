import { useEffect, useState } from "react";

/**
 * Gets bounding boxes for an element. This is implemented for you
 */
export function getElementBounds(elem: HTMLElement) {
  const bounds = elem.getBoundingClientRect();
  const top = bounds.top + window.scrollY;
  const left = bounds.left + window.scrollX;

  return {
    x: left,
    y: top,
    top,
    left,
    width: bounds.width,
    height: bounds.height,
  };
}

/**
 * **TBD:** Implement a function that checks if a point is inside an element
 */
export function isPointInsideElement(
  coordinate: { x: number; y: number },
  element: HTMLElement,
): boolean {
  const rect = element.getBoundingClientRect();
  const { x, y } = coordinate;

  return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
}

/**
 * **TBD:** Implement a function that returns the height of the first line of text in an element
 * We will later use this to size the HTML element that contains the hover player
 */
export function getLineHeightOfFirstLine(element: HTMLElement): number {
  // Find the first text-containing node (text node or element with text)
  const walker = document.createTreeWalker(
    element,
    NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT,
    {
      acceptNode(node) {
        if (node.nodeType === Node.TEXT_NODE) {
          return node.textContent?.trim()
            ? NodeFilter.FILTER_ACCEPT
            : NodeFilter.FILTER_SKIP;
        }
        if (node.nodeType === Node.ELEMENT_NODE) {
          return (node as HTMLElement).innerText.trim()
            ? NodeFilter.FILTER_ACCEPT
            : NodeFilter.FILTER_SKIP;
        }
        return NodeFilter.FILTER_SKIP;
      },
    },
  );

  let first: Node | null = walker.nextNode();

  if (!first) {
    // fallback: use the element itself
    const style = window.getComputedStyle(element);
    return parseFloat(style.fontSize);
  }

  // If the readable node is a text node, use its parent
  const elementForStyle =
    first.nodeType === Node.TEXT_NODE
      ? first.parentElement!
      : (first as HTMLElement);

  const style = window.getComputedStyle(elementForStyle);

  const fontSize = parseFloat(style.fontSize);
  const lineHeightRaw = style.lineHeight;

  if (lineHeightRaw === "normal") {
    return fontSize * 1.2; // typical default
  }

  const numeric = parseFloat(lineHeightRaw);
  if (!isNaN(numeric)) return numeric;

  // fallback
  return fontSize;
}

export type HoveredElementInfo = {
  element: HTMLElement;
  top: number;
  left: number;
  heightOfFirstLine: number;
};

/**
 * **TBD:** Implement a React hook to be used to help to render hover player
 * Return the absolute coordinates on where to render the hover player
 * Returns null when there is no active hovered paragraph
 * Note: If using global event listeners, attach them window instead of document to ensure tests pass
 */
export function useHoveredParagraphCoordinate(
  parsedElements: HTMLElement[],
): HoveredElementInfo | null {
  const [hoverInfo, setHoverInfo] = useState<HoveredElementInfo | null>(null);

  useEffect(() => {
    if (!parsedElements || parsedElements.length === 0) {
      setHoverInfo(null);
      return;
    }

    let lastHovered: HTMLElement | null = null;

    const handleMouseMove = (e: MouseEvent) => {
      const hovered = parsedElements.find((el) =>
        isPointInsideElement({ x: e.clientX, y: e.clientY }, el),
      );

      if (!hovered) {
        lastHovered = null;
        setHoverInfo(null);
        return;
      }

      if (hovered === lastHovered) return;
      lastHovered = hovered;

      const rect = hovered.getBoundingClientRect();
      const heightOfFirstLine = getLineHeightOfFirstLine(hovered);

      setHoverInfo({
        element: hovered,
        top: rect.top + window.scrollY,
        left: rect.left + window.scrollX,
        heightOfFirstLine,
      });
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, [parsedElements]);

  return hoverInfo;
}
