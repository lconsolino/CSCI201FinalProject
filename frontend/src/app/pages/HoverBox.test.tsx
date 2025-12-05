// HoverBox.test.tsx
import { renderWithMantine } from "../../test-utils";
import { render, screen } from "@testing-library/react";
import { HoverBox } from "./Map"; // adjust path if needed

describe("HoverBox component", () => {

  test("renders the location name", () => {
    renderWithMantine(<HoverBox name="Leavey Library" rating={4.5} onImage={true} />);

    expect(screen.getByText("Leavey Library")).toBeInTheDocument();
  });

  test("renders the correct rating stars", () => {
    // 4.5 → your component generates: "★★★★⯨☆"
    // (4 full stars, 1 half star, 0 empty stars)

    renderWithMantine(<HoverBox name="Leavey" rating={4.5} onImage={true} />);

    // Try to find the stars output
    const stars = screen.getByText(/★★★★/);

    expect(stars).toBeInTheDocument();
  });

});