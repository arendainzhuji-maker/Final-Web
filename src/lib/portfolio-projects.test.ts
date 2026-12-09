import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  cleanNeighbourhoods,
  portfolioDescription,
  portfolioSortKey,
  sortPortfolioProjects,
  type PortfolioProject,
} from "./portfolio-projects";

function stub(partial: Partial<PortfolioProject>): PortfolioProject {
  return {
    id: "1",
    slug: "1",
    title: "Project",
    city: "",
    neighbourhoods: "",
    date: "",
    sortKey: "",
    households: "",
    businesses: "",
    businessCount: null,
    status: "In Progress",
    deliveryMethod: "",
    description: "",
    href: "/",
    localHref: "",
    frontImage: null,
    backImage: null,
    photos: [],
    source: "edition",
    ...partial,
  };
}

describe("portfolioSortKey", () => {
  it("parses seasons and month labels", () => {
    assert.equal(portfolioSortKey("Spring 2027"), "2027-04-01");
    assert.equal(portfolioSortKey("December 2026"), "2026-12-01");
    assert.equal(portfolioSortKey("June 2025", "2025-06-01"), "2025-06-01");
  });
});

describe("cleanNeighbourhoods", () => {
  it("strips featuring copy", () => {
    assert.equal(
      cleanNeighbourhoods("Featuring local businesses in Erin Ridge, Deer Ridge & Oakmont.", "St. Albert"),
      "Erin Ridge, Deer Ridge & Oakmont",
    );
  });
});

describe("portfolioDescription", () => {
  it("replaces generic explore copy", () => {
    const text = portfolioDescription({
      description: "Explore special offers and local businesses featured in your Edmonton edition.",
      city: "Edmonton",
      neighbourhoods: "Rosenthal, Secord, Webber Greens & Potter Greens",
      status: "Past Project",
    });
    assert.equal(text, "Showcasing local businesses across Edmonton.");
    assert.doesNotMatch(text, /explore special offers/i);
  });

  it("uses household quantity when available", () => {
    const text = portfolioDescription({
      description: "We're bringing local businesses together. This project is currently in development.",
      city: "Calgary",
      neighbourhoods: "Upper Mount Royal, Elbow Park & Britannia",
      households: "5,000 homes",
      status: "In Development",
    });
    assert.equal(text, "Connecting local businesses with 5,000 households across Calgary.");
  });
});

describe("sortPortfolioProjects", () => {
  it("orders newest first", () => {
    const sorted = sortPortfolioProjects([
      stub({ id: "a", title: "A", sortKey: "2025-01-01" }),
      stub({ id: "b", title: "B", sortKey: "2027-04-01" }),
      stub({ id: "c", title: "C", sortKey: "2026-12-01" }),
    ]);
    assert.deepEqual(
      sorted.map((item) => item.id),
      ["b", "c", "a"],
    );
  });
});
