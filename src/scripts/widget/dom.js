// A tiny element builder, so the widget needs no framework. Never pass page text as markup: it goes in as text.
export const h = (tag, attributes = {}, children = []) => {
  const element = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) {
    if (value !== false && value !== null && value !== undefined) {
      element.setAttribute(name, value === true ? "" : value);
    }
  }
  element.append(...children.filter(Boolean));
  return element;
};

// Why: only for the markup we ship ourselves (the brand SVGs), never for text of the page or of a visitor.
export const fromMarkup = (markup) => {
  const template = document.createElement("template");
  template.innerHTML = markup.trim();
  return template.content.firstElementChild;
};
