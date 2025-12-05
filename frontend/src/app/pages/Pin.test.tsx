// Pin.test.tsx
import { renderWithMantine } from "../../test-utils";
import { render, screen } from "@testing-library/react";
import { Pin } from "./Map"; // adjust path as needed

describe("Pin component", () => {

  test("shows pin image when onImage = false", () => {
    renderWithMantine(<Pin name="Test Spot" rating={4} onImage={false} />);

    const img = screen.getByAltText("test");
    expect(img).toBeInTheDocument();
  });

  test("shows HoverBox when onImage = true", () => {
    renderWithMantine(<Pin name="Test Spot" rating={4} onImage={true} />);

    // HoverBox should show the name text
    expect(screen.getByText("Test Spot")).toBeInTheDocument();
  });

});