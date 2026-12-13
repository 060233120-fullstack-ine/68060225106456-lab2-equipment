import type { Equipment } from "../types";
import { loadItems, saveItems } from "../data/store";
import {
  addItem,
  borrowItem,
  listAvailable,
  removeItem,
  returnItem,
} from "../domain/borrowRules";

const USER_ID = "ก้อง";

const list = document.querySelector("#equipment-list");
const summary = document.querySelector("#summary");
const message = document.querySelector("#message");
const form = document.querySelector("#add-form");
const input = document.querySelector("#new-name");

if (!(list instanceof HTMLUListElement)) throw new Error("ไม่พบ <ul id=\"equipment-list\">");
if (!(summary instanceof HTMLParagraphElement)) throw new Error("ไม่พบ <p id=\"summary\">");
if (!(message instanceof HTMLParagraphElement)) throw new Error("ไม่พบ <p id=\"message\">");
if (!(form instanceof HTMLFormElement)) throw new Error("ไม่พบ <form id=\"add-form\">");
if (!(input instanceof HTMLInputElement)) throw new Error("ไม่พบ <input id=\"new-name\">");

let items: Equipment[] = loadItems();

const showMessage = (text: string, kind: "error" | "info" = "error"): void => {
  message.textContent = text;
  message.dataset.kind = kind;
  message.hidden = text === "";
};

const createActionButton = (
  text: string,
  action: "borrow" | "return" | "remove",
  id: number,
): HTMLButtonElement => {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = text;
  button.dataset.action = action;
  button.dataset.id = String(id);
  return button;
};

const render = (current: readonly Equipment[]): void => {
  list.replaceChildren();
  summary.textContent =
    `มีอุปกรณ์ ${current.length} รายการ · ว่าง ${listAvailable(current).length}`;

  for (const item of current) {
    const li = document.createElement("li");
    const status = document.createElement("span");
    status.textContent =
      item.status === "available"
        ? `${item.name} · ว่าง`
        : `${item.name} · ${item.borrowedBy ?? "ไม่ทราบ"}ยืม`;

    li.append(status);
    li.append(
      item.status === "available"
        ? createActionButton("ยืม", "borrow", item.id)
        : createActionButton("คืน", "return", item.id),
    );
    li.append(createActionButton("ลบ", "remove", item.id));
    list.append(li);
  }
};

form.addEventListener("submit", (event) => {
  event.preventDefault();
  try {
    items = addItem(items, input.value);
    saveItems(items);
    render(items);
    input.value = "";
    showMessage("");
  } catch (err) {
    showMessage(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
  }
});

list.addEventListener("click", (event) => {
  const button = event.target;
  if (!(button instanceof HTMLButtonElement)) return;

  const id = Number(button.dataset.id);
  try {
    switch (button.dataset.action) {
      case "borrow":
        items = borrowItem(items, id, USER_ID);
        break;
      case "return":
        items = returnItem(items, id);
        break;
      case "remove":
        items = removeItem(items, id);
        break;
      default:
        return;
    }
    saveItems(items);
    render(items);
    showMessage("");
  } catch (err) {
    showMessage(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
  }
});

render(items);
showMessage(`ยืมในชื่อ ${USER_ID}`, "info");
