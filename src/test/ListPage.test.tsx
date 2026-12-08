import { cleanup, render, screen } from "@testing-library/react"
import { MemoryRouter } from "react-router-dom"
import { afterEach, expect, test } from "vitest"
import ListPage from "@/boilerplate/common/ListPage"

type Item = { id: string; name: string }
const items: Item[] = [{ id: "a", name: "Alpha" }, { id: "b", name: "Beta" }]

afterEach(() => {
  cleanup()
})

function page(props: Partial<React.ComponentProps<typeof ListPage<Item>>> = {}) {
  return (
    <MemoryRouter>
      <ListPage<Item>
        title="Things"
        list={items}
        isLoading={false}
        getKey={(i) => i.id}
        renderItem={(i) => i.name}
        {...props}
      />
    </MemoryRouter>
  )
}
const overlay = () => document.querySelector('[data-slot="spinner"][data-overlay]')
const list = () => document.querySelector('[data-slot="list"]')

test("rows, with header and create link", () => {
  render(page({ createLink: "/new", createLabel: "Import", subtitle: "All of them" }))
  expect(screen.getByRole("heading", { name: "Things" })).toBeTruthy()
  expect(screen.getByText("All of them")).toBeTruthy()
  expect(screen.getByText("Import").closest("a")?.getAttribute("href")).toBe("/new")
  expect(screen.getAllByRole("listitem").map((li) => li.textContent)).toEqual(["Alpha", "Beta"])
  expect(screen.queryByRole("status")).toBeNull()
})

test("first load: a plain spinner, header and filters still shown", () => {
  render(page({ list: [], isLoading: true, filters: <button type="button">Last 7 days</button> }))
  expect(screen.getByRole("status")).toBeTruthy()
  expect(overlay()).toBeNull()
  expect(screen.getByRole("group", { name: "Things filters" })).toBeTruthy()
})

test("loading with rows: stale rows stay, inert, under the overlay", () => {
  render(page({ isLoading: true }))
  expect(overlay()).toBeTruthy()
  expect(list()?.hasAttribute("inert")).toBe(true)
  expect(list()?.getAttribute("aria-busy")).toBe("true")
  expect(screen.getByText("Alpha")).toBeTruthy()
})

test("empty: the page's empty state, or the default", () => {
  const { rerender } = render(page({ list: [], emptyState: <p>Nothing here yet</p> }))
  expect(screen.getByText("Nothing here yet")).toBeTruthy()
  rerender(page({ list: null }))
  expect(document.querySelector('[data-slot="empty-state"]')).toBeTruthy()
})

test("error with no rows replaces the empty state; with rows it shows under them", () => {
  const { rerender } = render(page({ list: [], error: "Server down", emptyState: <p>Nothing here yet</p> }))
  expect(screen.getByText("Couldn't load things")).toBeTruthy()
  expect(screen.getByText("Server down")).toBeTruthy()
  expect(screen.queryByText("Nothing here yet")).toBeNull()
  rerender(page({ error: "Server down" }))
  expect(screen.getByRole("alert").textContent).toBe("Server down")
  expect(screen.getByText("Alpha")).toBeTruthy()
})

test("getHref makes each row a link", () => {
  render(page({ getHref: (i) => `/things/${i.id}` }))
  expect(screen.getByRole("link", { name: "Beta" }).getAttribute("href")).toBe("/things/b")
})
