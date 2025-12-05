// MapMarker.test.tsx
import React from "react";
import { renderWithMantine } from "../../test-utils";
import { screen, fireEvent } from "@testing-library/react";
import { MapMarker } from "./Map";
import { vi } from "vitest";

// ---- MOCKS ----

// mock AdvancedMarker so it behaves like a div forwarding ALL events
vi.mock("@vis.gl/react-google-maps", () => {
  return {
    AdvancedMarker: ({
      children,
      onMouseEnter,
      onMouseLeave,
      onClick
    }: any) => (
      <div
        data-testid="advanced-marker"
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
        onClick={onClick}
      >
        {children}
      </div>
    )
  };
});

// mock navigate() — your component expects a function
const mockNavigate = vi.fn();
vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => mockNavigate
}));

// ---- TEST DATA ----
const mockMapItem = {
  LocationId: 123,
  Name: "Doheny Library",
  Rating: 4.5,
  Latitude: 34.1,
  Longitude: -118.3
};

describe("MapMarker component", () => {
  beforeEach(() => {
    mockNavigate.mockClear();
  });

  test("hovering calls setOnImage → Pin switches from image → hoverbox", () => {
    renderWithMantine(<MapMarker mapItem={mockMapItem} />);

    const marker = screen.getByTestId("advanced-marker");

    // initially: onImage = false → image is shown
    const img = screen.getByAltText("test");
    expect(img).toBeVisible();

    // simulate hover
    fireEvent.mouseEnter(marker);

    // now the image should be hidden (display:none makes it disappear)
    expect(screen.getByAltText("test")).not.toBeVisible();
  });

  test("clicking the marker triggers navigate()", () => {
    renderWithMantine(<MapMarker mapItem={mockMapItem} />);

    const marker = screen.getByTestId("advanced-marker");

    fireEvent.click(marker);

    expect(mockNavigate).toHaveBeenCalledWith({
      to: "/locations",
      search: { id: 123 }
    });
  });

  test("Pin receives correct initial props (image visible initially)", () => {
    renderWithMantine(<MapMarker mapItem={mockMapItem} />);

    // initial state: onImage = false → image visible
    expect(screen.getByAltText("test")).toBeInTheDocument();
  });
});