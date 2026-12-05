import { cleanup, render, screen } from "@testing-library/react"
import { MemoryRouter } from "react-router-dom"
import { afterEach, expect, test } from "vitest"
import ListPage from "@/boilerplate/common/ListPage"
import ListPageFilters from "@/boilerplate/common/ListPageFilters"

afterEach(cleanup)

test("ListPageFilters is a labelled group", () => {
  render(<ListPageFilters label="Row filters"><button type="button">One</button></ListPageFilters>)
  expect(screen.getByRole("group", { name: "Row filters" })).toBeTruthy()
  render(<ListPageFilters><button type="button">Two</button></ListPageFilters>)
  expect(screen.getByRole("group", { name: "Filters" })).toBeTruthy()
})

test("existing props still work: no filters, no sentinel, no overlay", () => {
  render(
    <MemoryRouter>
      <ListPage title="Things" list={["a"]} isLoading={false} createLink="/new" />
    </MemoryRouter>,
  )
  expect(document.querySelector('[data-slot="list-page-filters"]')).toBeNull()
  expect(document.querySelector('[data-slot="list-page-sentinel"]')).toBeNull()
  expect(screen.getByText("Create New").closest("a")?.getAttribute("href")).toBe("/new")
})
